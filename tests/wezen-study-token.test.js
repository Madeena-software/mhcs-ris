const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { once } = require('node:events');

const backend = path.join(__dirname, '../backend/src');
const studyUID = '1.2.3.4';
const performingId = '0123456789abcdef01234567';

function loadBackendFile(filename, modules, globals = {}){
    const module = { exports: {} };
    const source = fs.readFileSync(path.join(backend, filename), 'utf8');
    vm.runInNewContext(source, {
        module,
        require: name => modules[name],
        ...globals,
    }, { filename });
    return module.exports;
}

test('study token handles Wezen success, failure and timeout', { timeout: 5000 }, async t => {
    let behavior;
    let requests = 0;
    let upstreamResponse;
    let lastRequest;
    const upstream = http.createServer((req, res) => {
        requests++;
        lastRequest = req;
        upstreamResponse = res;
        switch(behavior){
            case 'unavailable':
                res.writeHead(503).end();
                break;
            case 'disconnected':
                req.socket.destroy();
                break;
            case 'truncated':
                res.writeHead(200, { 'Content-Length': '100' });
                res.write('<manifest>');
                setTimeout(() => res.destroy(), 15);
                break;
            case 'hanging':
                res.writeHead(200);
                res.write('<manifest>');
                break;
            default:
                res.end(behavior);
        }
    });

    upstream.listen(0, '127.0.0.1');
    await once(upstream, 'listening');
    t.after(() => {
        upstream.closeAllConnections();
        upstream.close();
    });

    const settings = {
        wezen: { host: '127.0.0.1', port: upstream.address().port },
        sirius_frontend: { port: 8080 },
        ip_server: 'viewer.example',
        AUTH_JWT_SECRET: 'test-only',
    };
    const xml2js = {
        async parseStringPromise(xml){
            switch(xml){
                case '<manifest><arcQuery><Patient/></arcQuery></manifest>':
                    return { manifest: { arcQuery: [{ Patient: [''] }] } };
                case '<manifest><arcQuery/></manifest>':
                    return { manifest: { arcQuery: [''] } };
                case '<manifest/>':
                    return { manifest: '' };
                case '<html/>':
                    return { html: '' };
                default:
                    throw new Error('Invalid XML fixture');
            }
        },
    };
    const services = loadBackendFile('main.services.js', {
        path,
        fs: { readFileSync: () => '' },
        'js-yaml': { load: () => settings },
        './main.languages': () => ({}),
        xml2js,
    }, { fetch });
    let studies = [{ appointment: { study_iuid: studyUID } }];
    const handler = loadBackendFile('wezen/handlers/studyToken.js', {
        '../../main.services': services,
        '../../main.languages': () => ({
            db: { query_no_data: 'No data' },
            jwt: { sign_error: 'Signing failed' },
            http: { bad_request: 'Bad request' },
        }),
        '../../modules/performing/schemas': { Model: { aggregate: () => ({ exec: async () => studies }) } },
        mongoose: { Types: { ObjectId: class {} } },
        jsonwebtoken: {
            sign(payload, _secret, options){
                assert.equal(payload.aud, 'wezen');
                assert.equal(options.expiresIn, '5m');
                return 'test-token';
            },
        },
    }, {
        AbortSignal: {
            timeout(milliseconds){
                assert.equal(milliseconds, 10_000);
                return AbortSignal.timeout(250);
            },
        },
    });

    async function lookup(accessType = 'ohif'){
        let code;
        const responses = [];
        await handler({ query: { fk_performing: performingId, accessType }, decoded: { sub: 'test-user' } }, {
            status(status){
                code = status;
                return this;
            },
            send(body){
                responses.push({ code, body });
            },
        });
        assert.equal(responses.length, 1);
        return responses[0];
    }

    await t.test('all viewer types keep the export and lookup UID', async () => {
        behavior = '<manifest><arcQuery><Patient/></arcQuery></manifest>';
        for(const [accessType, viewerType] of [['ohif', 'ohif'], ['weasis', 'weasis.xml'], ['dicom.zip', 'dicom.zip']]){
            const { code, body } = await lookup(accessType);
            assert.equal(code, 200);
            assert.equal(body.success, true);
            const viewerPath = new URL(body.path);
            const exportUrl = accessType === 'ohif' ? new URL(viewerPath.searchParams.get('url')) : viewerPath;
            assert.equal(exportUrl.searchParams.get('StudyInstanceUID'), studyUID);
            assert.equal(exportUrl.searchParams.get('accessType'), viewerType);
            const probe = new URL(lastRequest.url, 'http://localhost');
            assert.equal(probe.searchParams.get('StudyInstanceUID'), studyUID);
            assert.equal(probe.searchParams.get('accessType'), 'weasis.xml');
            assert.equal(probe.searchParams.get('max'), '1');
            assert.equal(lastRequest.headers.authorization, 'Bearer test-token');
        }
    });

    await t.test('valid empty manifests keep the no-image result', async () => {
        for(const xml of ['<manifest/>', '<manifest><arcQuery/></manifest>']){
            behavior = xml;
            const { code, body } = await lookup();
            assert.equal(code, 200);
            assert.equal(body.success, false);
            assert.equal(body.message, 'wezen | pacs: No data');
        }
    });

    await t.test('missing study or appointment skips Wezen', async () => {
        const previousRequests = requests;
        for(const records of [[], [{}], [{ appointment: {} }]]){
            studies = records;
            const { code, body } = await lookup();
            assert.equal(code, 200);
            assert.equal(body.message, 'wezen: No data');
        }
        assert.equal(requests, previousRequests);
        studies = [{ appointment: { study_iuid: studyUID } }];
    });

    await t.test('failed requests and invalid payloads return 502', async () => {
        for(const fixture of ['unavailable', 'disconnected', 'truncated', '<manifest>', '<html/>']){
            behavior = fixture;
            const { code, body } = await lookup();
            assert.equal(code, 502, behavior);
            assert.equal(body.message, 'Wezen study lookup failed.');
        }
    });

    await t.test('a hanging body is cancelled and returns 504', async () => {
        behavior = 'hanging';
        upstreamResponse = undefined;
        const { code, body } = await lookup();
        assert.equal(code, 504);
        assert.equal(body.message, 'Wezen study lookup timed out.');
        assert.ok(upstreamResponse);
        if(!upstreamResponse.destroyed){
            await once(upstreamResponse, 'close');
        }
        assert.equal(upstreamResponse.writableEnded, false);
    });
});
