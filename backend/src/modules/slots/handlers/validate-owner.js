const { Model: Service } = require('../../services/schemas');
const { Model: Equipment } = require('../../equipments/schemas');
const { Model: Branch } = require('../../branches/schemas');
const mainServices = require('../../../main.services');
const currentLang = require('../../../main.languages')(mainServices.getFileSettings().language);
const objectId = /^[0-9a-f]{24}$/i;

module.exports = async (req, res, currentSchema, operation) => {
    if(operation === 'update' && req.body.domain === undefined && req.body.fk_equipment === undefined){ return true; }

    try {
        let stored;
        if(operation === 'update'){
            if(!mainServices.validateRequestID(req.body._id, res)){ return false; }
            stored = await currentSchema.Model.findById(req.body._id, 'domain fk_equipment').lean().exec();
            if(!stored){
                res.status(200).send({ success: true, message: currentLang.db.id_no_results });
                return false;
            }
        }

        const domain = req.body.domain === undefined ? stored?.domain : req.body.domain;
        const equipmentId = req.body.fk_equipment === undefined ? stored?.fk_equipment : req.body.fk_equipment;
        if(domain && objectId.test(domain.organization) && objectId.test(domain.service) &&
            objectId.test(equipmentId) && (domain.branch === undefined || objectId.test(domain.branch))){
            const [service, equipment, branch] = await Promise.all([
                Service.findById(domain.service, 'fk_branch fk_organization fk_equipments').lean().exec(),
                Equipment.findById(equipmentId, 'fk_branch fk_organization').lean().exec(),
                domain.branch && Branch.findById(domain.branch, 'fk_organization').lean().exec(),
            ]);

            const organization = String(domain.organization);
            const branchId = String(domain.branch ?? '');
            const equipmentAssigned = service?.fk_equipments?.some(id => String(id) === String(equipmentId));
            if(service && equipment && equipmentAssigned &&
                String(service.fk_branch ?? '') === branchId && String(equipment.fk_branch ?? '') === branchId){
                if(branchId && String(branch?.fk_organization) === organization &&
                    String(service.fk_organization ?? organization) === organization &&
                    String(equipment.fk_organization ?? organization) === organization){ return true; }

                if(!branchId && String(service.fk_organization) === organization &&
                    String(equipment.fk_organization) === organization &&
                    !await Branch.exists({ fk_organization: organization })){ return true; }
            }
        }

        res.status(422).send({
            success: false,
            message: currentLang.db.validate_error,
            validate_errors: [currentLang.db.not_valid_fk + ' | "domain" / "fk_equipment".']
        });
    } catch (err) {
        mainServices.sendError(res, currentLang.db.query_error, err);
    }
    return false;
};
