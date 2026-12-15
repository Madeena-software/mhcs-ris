//--------------------------------------------------------------------------------------------------------------------//
// EQUIPMENTS SAVE HANDLER:
//--------------------------------------------------------------------------------------------------------------------//
//Import app modules:
const mainServices  = require('../../../main.services');                            // Main services
const mainSettings  = mainServices.getFileSettings();                               // File settings (YAML)
const currentLang   = require('../../../main.languages')(mainSettings.language);    // Language Module

//Import Module Services:
const moduleServices = require('../../modules.services');
const resolveMasterOwner = require('../../master-owner');

module.exports = async (req, res, currentSchema, operation) => {
    let owner;
    try {
        owner = await resolveMasterOwner(req, res, currentSchema, operation, moduleServices);
    } catch (err) {
        return mainServices.sendError(res, currentLang.db.query_error, err);
    }
    if(!owner){ return; }

    //Set referenced elements (FKs - Check existence):
    let referencedElements = [[owner.organization, 'organizations']];
    
    //Set referenced elements (FKs - Check existence) [Arrays case]:
    if(req.body.fk_modalities){
        for(let currentKey in req.body.fk_modalities){
            referencedElements.push([ req.body.fk_modalities[currentKey], 'modalities' ]);
        }
    }

    //Excecute main query:
    switch(operation){
        case 'insert':
            await moduleServices.insert(req, res, currentSchema, referencedElements);
            break;
        case 'update':
            await moduleServices.update(req, res, currentSchema, referencedElements);
            break;
        default:
            res.status(500).send({ success: false, message: currentLang.db.not_allowed_save });
            break;
    }
}
//--------------------------------------------------------------------------------------------------------------------//