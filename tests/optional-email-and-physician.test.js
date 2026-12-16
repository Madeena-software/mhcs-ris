const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const backend = path.join(__dirname, '../backend/src');

function loadBackendFile(filename, modules, globals = {}){
    const module = { exports: {} };
    const source = fs.readFileSync(path.join(backend, filename), 'utf8');
    vm.runInNewContext(source, {
        module,
        require: name => {
            if(Object.prototype.hasOwnProperty.call(modules, name)){
                return modules[name];
            }
            throw new Error(`Unexpected require(${name}) in ${filename}`);
        },
        ...globals,
    }, { filename });
    return module.exports;
}

function createValidatorRecorder(){
    const chains = {};
    function body(field){
        const record = { field, calls: [] };
        chains[field] = record;
        const api = new Proxy({}, {
            get(_target, prop){
                return (...args) => {
                    record.calls.push({ method: String(prop), args });
                    return api;
                };
            }
        });
        return api;
    }
    return { body, chains };
}

function createMongooseStub(){
    class Schema {
        constructor(definition){
            this.definition = definition;
        }
    }
    const models = {};
    return {
        Schema,
        ObjectId: 'ObjectId',
        model(name, schema){
            models[name] = schema;
            return { modelName: name, schema };
        },
        models,
    };
}

const langStub = {
    ris: {
        schema_validator: {
            isMongoId: 'isMongoId',
            isPassword: 'isPassword',
            isEmail: 'isEmail',
            isRequired: 'isRequired',
            isRequiredInt: 'isRequiredInt',
            isLength: 'isLength',
            isBoolean: 'isBoolean',
        },
        report_auth_error: 'Auth error',
        report_authenticated: 'Report authenticated',
    },
    db: {
        insert_error_log: 'Log error',
        query_error: 'Query error',
    },
    patient_messages: {
        greeting: 'Halo {name},',
        report_attached: 'Laporan tanggal {date} terlampir.',
        automatic_notice: 'Pesan otomatis.',
        report_filename: 'laporan.pdf',
        report_subject: 'Laporan Pemeriksaan',
    },
};

test('users schema allows nullable/empty email and email_alt while keeping unset support', () => {
    const mongoose = createMongooseStub();
    const { body, chains } = createValidatorRecorder();

    const usersSchema = loadBackendFile('modules/users/schemas.js', {
        mongoose,
        'express-validator': { body },
        '../../main.middlewares': { isPassword: schema => schema },
        '../../main.services': { getFileSettings: () => ({ language: 'id' }) },
        '../../main.languages': () => langStub,
    });

    assert.ok(usersSchema.AllowedUnsetValues.includes('email'));
    assert.ok(usersSchema.AllowedUnsetValues.includes('email_alt'));

    for(const field of ['email', 'email_alt']){
        const def = usersSchema.Model.schema.definition[field];
        assert.equal(def.set(''), undefined, `${field} setter should convert empty string to undefined`);
        assert.equal(def.set(null), null, `${field} setter should allow null`);
        assert.equal(def.set('patient@example.com'), 'patient@example.com');

        const optionalCall = chains[field].calls.find(c => c.method === 'optional');
        assert.equal(optionalCall?.args.length, 1);
        assert.equal(optionalCall?.args[0]?.nullable, true);
        assert.equal(optionalCall?.args[0]?.checkFalsy, true);
    }
});

test('appointment_requests schema allows nullable/empty patient.email and requesting physician fields', () => {
    const mongoose = createMongooseStub();
    const { body, chains } = createValidatorRecorder();

    const arSchema = loadBackendFile('modules/appointment_requests/schemas.js', {
        mongoose,
        'express-validator': { body },
        '../../main.services': { getFileSettings: () => ({ language: 'id' }) },
        '../../main.languages': () => langStub,
    });

    assert.ok(arSchema.AllowedUnsetValues.includes('extra'));

    const patientSchema = arSchema.Model.schema.definition.patient.type;
    const emailDef = patientSchema.definition.email;
    assert.equal(emailDef.set(''), undefined);
    assert.equal(emailDef.set(null), null);
    assert.equal(emailDef.set('patient@example.com'), 'patient@example.com');

    for(const field of ['patient.email', 'extra.physician_id', 'extra.physician_name', 'extra.physician_prof_id', 'extra.physician_contact']){
        const optionalCall = chains[field].calls.find(c => c.method === 'optional');
        assert.equal(optionalCall?.args.length, 1, `${field} must pass options to optional()`);
        assert.equal(optionalCall?.args[0]?.nullable, true, `${field} must accept nullable values`);
        assert.equal(optionalCall?.args[0]?.checkFalsy, true, `${field} must accept empty string values`);
    }
});

test('patient surname is nullable while first name stays required and legacy surnames remain readable', () => {
    for(const [moduleName, fieldPrefix] of [['people', ''], ['appointment_requests', 'patient.']]){
        const { body, chains } = createValidatorRecorder();
        const schema = loadBackendFile(`modules/${moduleName}/schemas.js`, {
            mongoose: createMongooseStub(),
            'express-validator': { body },
            '../../main.services': { getFileSettings: () => ({ language: 'id' }) },
            '../../main.languages': () => langStub,
        });

        const root = schema.Model.schema.definition;
        const patient = fieldPrefix ? root.patient.type.definition : root;
        assert.equal(patient.name_01.required, true);
        assert.equal(patient.surname_01.required, undefined);
        assert.ok(patient.surname_02);

        assert.equal(chains[fieldPrefix + 'name_01'].calls.some(call => call.method === 'optional'), false);
        const surnameCalls = chains[fieldPrefix + 'surname_01'].calls;
        assert.equal(surnameCalls.find(call => call.method === 'optional').args[0].nullable, true);
        const length = surnameCalls.find(call => call.method === 'isLength').args[0];
        assert.equal(length.min, 3);
        assert.equal(length.max, 30);
        if(!fieldPrefix) assert.ok(schema.AllowedUnsetValues.includes('surname_01'));
    }
});

test('appointment request updates reject invalid names and pass nullable surnames to persistence', async () => {
    const patients = [];
    const save = loadBackendFile('modules/appointment_requests/handlers/save.js', {
        'express-validator': { validationResult: req => ({ array: () => req.errors }) },
        '../../../main.services': { getFileSettings: () => ({ language: 'id' }) },
        '../../../main.languages': () => langStub,
        '../../modules.services': { update: async req => patients.push(req.validatedResult.set.patient) },
        '../../../mail/services': {},
        '../../procedures/schemas': {},
        '../../modalities/schemas': {},
    });
    const replies = [];
    const res = {
        status(code){
            assert.equal(code, 422);
            return this;
        },
        send(body){ replies.push(body); },
    };
    const patient = { name_01: 'Budi', surname_01: null, surname_02: 'Santoso' };
    const req = { body: { imaging: {}, referring: {} }, validatedResult: { set: { patient } } };

    for(const param of ['patient.name_01', 'patient.surname_01']){
        await save({ ...req, errors: [{ param, msg: param }] }, res, {}, 'update');
    }
    assert.equal(replies.length, 2);
    assert.deepEqual(patients, []);

    await save({ ...req, errors: [] }, res, {}, 'update');
    assert.deepEqual(patients, [patient]);
});

test('anesthesia requires a given name and accepts a nullable surname on insert and update', async () => {
    const { body, chains } = createValidatorRecorder();
    const schema = loadBackendFile('modules/performing/schemas.js', {
        mongoose: createMongooseStub(),
        'express-validator': { body },
        '../../main.services': { getFileSettings: () => ({ language: 'id' }) },
        '../../main.languages': () => langStub,
    });
    const anesthesia = schema.Model.schema.definition.anesthesia.type.definition;
    assert.equal(anesthesia.name.required, true);
    assert.equal(anesthesia.surname.required, undefined);
    const surnameRules = chains['anesthesia.surname'].calls;
    assert.equal(surnameRules.find(call => call.method === 'optional').args[0].nullable, true);
    assert.ok(surnameRules.some(call => call.method === 'isLength'));

    const updates = [];
    const save = loadBackendFile('modules/performing/handlers/save.js', {
        'express-validator': { validationResult: req => ({ array: () => req.errors }) },
        '../../../main.services': { getFileSettings: () => ({ language: 'id' }) },
        '../../../main.languages': () => langStub,
        '../../modules.services': {
            isDuplicated: async () => false,
            update: async req => updates.push(req.validatedResult.set.anesthesia),
        },
    });
    const data = { name: 'Sari', surname: null };
    const req = { body: {}, validatedResult: { set: { anesthesia: data } } };
    const replies = [];
    const res = {
        status(code){
            assert.equal(code, 422);
            return this;
        },
        send(reply){ replies.push(reply); },
    };
    for(const param of ['anesthesia.name', 'anesthesia.surname']){
        await save({ ...req, errors: [{ param, msg: param }] }, res, schema, 'update');
    }
    assert.equal(replies.length, 2);
    assert.deepEqual(updates, []);
    await save({ ...req, errors: [] }, res, schema, 'update');
    assert.deepEqual(updates, [data]);
});

test('report authenticate handler skips email when patient has no email and preserves fallback/cc behavior', async () => {
    const sentEmails = [];
    let currentPatient = { person: { name_01: 'Budi', surname_01: 'Santoso' } };

    const authenticate = loadBackendFile('modules/reports/handlers/authenticate.js', {
        moment: () => ({ format: () => '2026-12-15T10:00:00.000' }),
        '../../../main.services': {
            getFileSettings: () => ({ language: 'id' }),
            verifyPass: async () => true,
            datetimeFulCalendarFormater: () => ({ dateDay: '15', dateMonth: '12', dateYear: '2026' }),
            sendError: (res, msg, err) => res.status(500).send({ success: false, message: msg, error: err }),
        },
        '../../../main.languages': () => langStub,
        '../../modules.services': {
            reportsSaveController: async () => ({ success: true }),
            insertLog: async () => true,
        },
        '../services': {
            setLogos: async () => ({ logoEmailContent: '' }),
            createBase64Report: async () => ({
                base64: 'JVBERi0xLjQ=',
                report_complete_data: {
                    patient: currentPatient,
                    performing: { date: '2026-12-15T10:00:00.000Z' },
                    appointment: { imaging: { organization: { name: 'MHCS' } } },
                },
            }),
            getCompleteName: person => ({ names: person.name_01, surnames: person.surname_01 }),
        },
        '../../../mail/services': {
            sendEmail: async (_req, _res, _logElement, to, subject, _body, _attachments, _sendResponse, emailAlt) => {
                sentEmails.push({ to, subject, emailAlt });
            },
        },
        '../../users/schemas': {
            Model: {
                findById: () => ({
                    exec: async () => ({
                        toObject: () => ({ password: 'hash', status: true, fk_person: 'person1' }),
                    }),
                }),
            },
        },
    });

    const reportSchema = {
        Model: {
            modelName: 'reports',
            findById: () => ({
                exec: async () => ({
                    _id: 'report1',
                    fk_performing: 'perf1',
                    medical_signatures: ['sig1'],
                }),
            }),
            findOneAndUpdate: async () => ({ _id: 'report1', authenticated: { base64_report: 'JVBERi0xLjQ=' } }),
        },
    };

    async function invoke(patient){
        currentPatient = patient;
        let response;
        const req = {
            decoded: { sub: 'user1', session: { domain: 'org1', role: 1, concession: [] } },
            body: { _id: 'report1', password: 'secret-password' },
        };
        const res = {
            status(code){
                return {
                    send(payload){
                        response = { code, payload };
                    },
                };
            },
        };
        await authenticate(req, res, reportSchema);
        await new Promise(resolve => setImmediate(resolve));
        return response;
    }

    // 1. No email and no email_alt: skips mail delivery and authenticates cleanly.
    const resEmpty = await invoke({ person: { name_01: 'Budi', surname_01: 'Santoso' } });
    assert.equal(resEmpty.code, 200);
    assert.equal(resEmpty.payload.success, true);
    assert.equal(sentEmails.length, 0);

    // 2. Primary email null, email_alt present: delivers to email_alt with no CC.
    const resAltOnly = await invoke({
        person: { name_01: 'Budi', surname_01: 'Santoso' },
        email: null,
        email_alt: 'alt@example.com',
    });
    assert.equal(resAltOnly.code, 200);
    assert.equal(sentEmails.length, 1);
    assert.equal(sentEmails[0].to, 'alt@example.com');
    assert.equal(sentEmails[0].emailAlt, undefined);

    // 3. Both primary email and email_alt present: delivers to primary with CC.
    const resBoth = await invoke({
        person: { name_01: 'Budi', surname_01: 'Santoso' },
        email: 'main@example.com',
        email_alt: 'alt@example.com',
    });
    assert.equal(resBoth.code, 200);
    assert.equal(sentEmails.length, 2);
    assert.equal(sentEmails[1].to, 'main@example.com');
    assert.equal(sentEmails[1].emailAlt, 'alt@example.com');
});
