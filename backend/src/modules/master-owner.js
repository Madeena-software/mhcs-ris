const { Model: Branch } = require('./branches/schemas');
const mainServices = require('../main.services');
const currentLang = require('../main.languages')(mainServices.getFileSettings().language);
const objectId = /^[0-9a-f]{24}$/i;

module.exports = async (req, res, currentSchema, operation, moduleServices) => {
    const reject = () => res.status(422).send({
        success: false,
        message: currentLang.db.validate_error,
        validate_errors: [
            currentLang.ris.schema_validator.isRequired +
            ' | "fk_organization" / "fk_branch".'
        ]
    });

    let stored;
    if(operation === 'update'){
        if(!mainServices.validateRequestID(req.body._id, res)){ return; }
        stored = await currentSchema.Model.findById(req.body._id).lean().exec();
        if(!stored){
            res.status(200).send({ success: true, message: currentLang.db.id_no_results });
            return;
        }
    }

    const clearBranch = req.validatedResult?.unset?.fk_branch !== undefined;
    if(clearBranch && req.body.fk_branch !== undefined){ reject(); return; }
    const branch = clearBranch ? undefined : req.body.fk_branch ?? stored?.fk_branch ?? undefined;
    if(branch !== undefined && !objectId.test(branch)){ reject(); return; }

    const branchRecord = branch && await Branch.findById(branch, 'fk_organization').lean().exec();
    const organization = req.body.fk_organization ?? branchRecord?.fk_organization ?? stored?.fk_organization;
    if(!objectId.test(organization) || (branch && String(branchRecord?.fk_organization) !== String(organization))){
        reject();
        return;
    }
    if(!branch && await Branch.exists({ fk_organization: organization })){
        reject();
        return;
    }

    const session = req.decoded.session;
    if(Number(session.role) !== 1){
        const domainType = await moduleServices.domainIs(session.domain, res);
        const domain = await moduleServices.getCompleteDomain(session.domain, domainType);
        const previousBranch = stored?.fk_branch && await Branch.findById(stored.fk_branch, 'fk_organization').lean().exec();
        const previousOrganization = stored?.fk_organization ?? previousBranch?.fk_organization;
        if(String(organization) !== String(domain.organization) ||
            (stored && String(previousOrganization) !== String(domain.organization)) ||
            (domainType !== 'organizations' && (
                String(branch) !== String(domain.branch) ||
                (stored && String(stored.fk_branch) !== String(domain.branch))
            ))){
            res.status(401).send({ success: false, message: currentLang.rabc.operation_deny_domain });
            return;
        }
    }

    if(currentSchema.Model.modelName === 'services'){
        const equipment = req.body.fk_equipments ?? stored?.fk_equipments;
        if(!Array.isArray(equipment) || equipment.some(id => !objectId.test(id))){ reject(); return; }
        const { Model: Equipment } = require('./equipments/schemas');
        const equipmentScope = branch ? { fk_branch: branch } : { fk_organization: organization, fk_branch: null };
        const ids = [...new Set(equipment.map(String))];
        if(await Equipment.countDocuments({ _id: { $in: ids }, ...equipmentScope }) !== ids.length){
            reject();
            return;
        }
    }

    if(operation === 'insert'){
        req.body.fk_organization = organization;
    } else if(req.body.fk_organization !== undefined || req.body.fk_branch !== undefined || clearBranch){
        req.validatedResult.set = { ...req.validatedResult.set, fk_organization: organization };
    }
    return { organization, branch };
};
