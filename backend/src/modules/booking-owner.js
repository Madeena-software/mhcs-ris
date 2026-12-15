const { Model: Branch } = require('./branches/schemas');
const { Model: Equipment } = require('./equipments/schemas');
const { Model: Procedure } = require('./procedures/schemas');
const { Model: Service } = require('./services/schemas');
const { Model: Slot } = require('./slots/schemas');
const mainServices = require('../main.services');
const currentLang = require('../main.languages')(mainServices.getFileSettings().language);
const objectId = /^[0-9a-f]{24}$/i;

function same(left, right){
    return String(left ?? '').toLowerCase() === String(right ?? '').toLowerCase();
}

async function validDomain(domain){
    if(!domain || !objectId.test(domain.organization)){ return false; }
    if(domain.branch === undefined){
        return !await Branch.exists({ fk_organization: domain.organization });
    }
    return objectId.test(domain.branch) && Boolean(await Branch.exists({
        _id: domain.branch, fk_organization: domain.organization
    }));
}

async function validateCatalog(body, type){
    const domain = body.domain;
    if(!await validDomain(domain)){ return false; }
    const references = type === 'procedures' ? body.equipments : body.fk_procedures;
    if(!Array.isArray(references)){ return false; }
    const items = type === 'procedures' ? references.map(item => item?.fk_equipment) : references;
    if(items.some(id => !objectId.test(id))){ return false; }
    const ids = [...new Set(items.map(id => String(id).toLowerCase()))];
    const scope = type === 'procedures'
        ? (domain.branch ? { fk_branch: domain.branch } : { fk_organization: domain.organization, fk_branch: null })
        : { 'domain.organization': domain.organization, 'domain.branch': domain.branch ?? null };
    const model = type === 'procedures' ? Equipment : Procedure;
    return await model.countDocuments({ _id: { $in: ids }, ...scope }) === ids.length;
}

async function validService(domain){
    if(!domain || !objectId.test(domain.service) || !await validDomain(domain)){ return false; }
    const service = await Service.findById(domain.service, 'fk_branch fk_organization').lean().exec();
    return Boolean(service && same(service.fk_branch, domain.branch) &&
        same(service.fk_organization ?? (domain.branch ? domain.organization : undefined), domain.organization));
}

async function validateAppointment(body, type){
    if(!await validService(body.imaging) || !objectId.test(body.fk_slot) || !objectId.test(body.fk_procedure)){ return false; }
    if(type === 'appointments' && !await validService(body.reporting)){ return false; }
    const [slot, procedure] = await Promise.all([
        Slot.findById(body.fk_slot, 'domain').lean().exec(),
        Procedure.findById(body.fk_procedure, 'domain').lean().exec(),
    ]);
    return Boolean(slot && procedure &&
        same(slot.domain.organization, body.imaging.organization) &&
        same(slot.domain.branch, body.imaging.branch) &&
        same(slot.domain.service, body.imaging.service) &&
        same(procedure.domain.organization, body.imaging.organization) &&
        same(procedure.domain.branch, body.imaging.branch));
}

module.exports = async (req, res, currentSchema, operation) => {
    const type = currentSchema.Model.modelName;
    const fields = {
        files: ['domain'],
        procedures: ['domain', 'equipments'],
        procedure_categories: ['domain', 'fk_procedures'],
        appointments: ['imaging', 'reporting', 'fk_slot', 'fk_procedure'],
        appointments_drafts: ['imaging', 'fk_slot', 'fk_procedure']
    }[type];
    if(operation === 'update' && fields.every(key => req.body[key] === undefined)){ return true; }

    try {
        let body = req.body;
        if(operation === 'update'){
            if(!mainServices.validateRequestID(body._id, res)){ return false; }
            const stored = await currentSchema.Model.findById(body._id, fields.join(' ')).lean().exec();
            if(!stored){
                res.status(200).send({ success: true, message: currentLang.db.id_no_results });
                return false;
            }
            body = { ...stored, ...body };
        }

        const valid = type === 'files' ? await validDomain(body.domain)
            : type === 'procedures' || type === 'procedure_categories' ? await validateCatalog(body, type)
            : await validateAppointment(body, type);
        if(valid){ return true; }

        res.status(422).send({
            success: false,
            message: currentLang.db.validate_error,
            validate_errors: [currentLang.db.not_valid_fk + ' | "domain".']
        });
    } catch (err) {
        mainServices.sendError(res, currentLang.db.query_error, err);
    }
    return false;
};
