//--------------------------------------------------------------------------------------------------------------------//
// STUDY TOKEN FROM WEZEN HANDLER:
//--------------------------------------------------------------------------------------------------------------------//
//Import external modules:
const jwt       = require('jsonwebtoken');
const mongoose  = require('mongoose');

//Import app modules:
const mainServices  = require('../../main.services');                            // Main services
const mainSettings  = mainServices.getFileSettings();                            // File settings (YAML)
const currentLang   = require('../../main.languages')(mainSettings.language);    // Language Module

//Import schemas:
const performing = require('../../modules/performing/schemas');

//Set regexObjectId to validate:
const regexObjectId = /^[0-9a-fA-F]{24}$/;
const viewerAccessTypes = ['ohif', 'weasis', 'dicom.zip'];
// The viewer waits for this preflight before it can open.
const wezenTimeoutMs = 10_000;

module.exports = async (req, res) => {
    const { fk_performing, accessType } = req.query;
    if(typeof fk_performing === 'string' && regexObjectId.test(fk_performing) && viewerAccessTypes.includes(accessType)){
        //Set performing aggregate (same as find performing handler but with match _id and custom project):
        const aggregate = [
            //Appointment (Lookup & Unwind):
            { $lookup: {
                from: 'appointments',
                localField: 'fk_appointment',
                foreignField: '_id',
                as: 'appointment',
            }},
            { $unwind: { path: "$appointment", preserveNullAndEmptyArrays: true } },

            //------------------------------------------------------------------------------------------------------------//
            // APPOINTMENT IMAGING:
            //------------------------------------------------------------------------------------------------------------//
            //Organizations lookup:
            { $lookup: {
                from: 'organizations',
                localField: 'appointment.imaging.organization',
                foreignField: '_id',
                as: 'appointment.imaging.organization',
            }},

            //Branches lookup:
            { $lookup: {
                from: 'branches',
                localField: 'appointment.imaging.branch',
                foreignField: '_id',
                as: 'appointment.imaging.branch',
            }},

            //Services lookup:
            { $lookup: {
                from: 'services',
                localField: 'appointment.imaging.service',
                foreignField: '_id',
                as: 'appointment.imaging.service',
            }},

            //Unwind:
            { $unwind: { path: "$appointment.imaging.organization", preserveNullAndEmptyArrays: true } },
            { $unwind: { path: "$appointment.imaging.branch", preserveNullAndEmptyArrays: true } },
            { $unwind: { path: "$appointment.imaging.service", preserveNullAndEmptyArrays: true } },
            //------------------------------------------------------------------------------------------------------------//

            //------------------------------------------------------------------------------------------------------------//
            // APPOINTMENT REFERRING:
            //------------------------------------------------------------------------------------------------------------//
            //Organizations lookup:
            { $lookup: {
                from: 'organizations',
                localField: 'appointment.referring.organization',
                foreignField: '_id',
                as: 'appointment.referring.organization',
            }},

            //Branches lookup:
            { $lookup: {
                from: 'branches',
                localField: 'appointment.referring.branch',
                foreignField: '_id',
                as: 'appointment.referring.branch',
            }},

            //Services lookup:
            { $lookup: {
                from: 'services',
                localField: 'appointment.referring.service',
                foreignField: '_id',
                as: 'appointment.referring.service',
            }},

            //Users lookup:
            { $lookup: {
                from: 'users',
                localField: 'appointment.referring.fk_referring',
                foreignField: '_id',
                as: 'appointment.referring.fk_referring',
            }},

            //Unwind:
            { $unwind: { path: "$appointment.referring.organization", preserveNullAndEmptyArrays: true } },
            { $unwind: { path: "$appointment.referring.branch", preserveNullAndEmptyArrays: true } },
            { $unwind: { path: "$appointment.referring.service", preserveNullAndEmptyArrays: true } },
            { $unwind: { path: "$appointment.referring.fk_referring", preserveNullAndEmptyArrays: true } },
            //------------------------------------------------------------------------------------------------------------//

            //------------------------------------------------------------------------------------------------------------//
            // APPOINTMENT REPORTING:
            //------------------------------------------------------------------------------------------------------------//
            //Organizations lookup:
            { $lookup: {
                from: 'organizations',
                localField: 'appointment.reporting.organization',
                foreignField: '_id',
                as: 'appointment.reporting.organization',
            }},

            //Branches lookup:
            { $lookup: {
                from: 'branches',
                localField: 'appointment.reporting.branch',
                foreignField: '_id',
                as: 'appointment.reporting.branch',
            }},

            //Services lookup:
            { $lookup: {
                from: 'services',
                localField: 'appointment.reporting.service',
                foreignField: '_id',
                as: 'appointment.reporting.service',
            }},

            //Users lookup:
            { $lookup: {
                from: 'users',
                localField: 'appointment.reporting.fk_reporting',
                foreignField: '_id',
                as: 'appointment.reporting.fk_reporting',
            }},

            //Unwind:
            { $unwind: { path: "$appointment.reporting.organization", preserveNullAndEmptyArrays: true } },
            { $unwind: { path: "$appointment.reporting.branch", preserveNullAndEmptyArrays: true } },
            { $unwind: { path: "$appointment.reporting.service", preserveNullAndEmptyArrays: true } },

            //(fix array case)Unwind appointment.reporting.fk_reporting [Array] (Unwind):
            //{ $unwind: { path: "$appointment.reporting.fk_reporting", preserveNullAndEmptyArrays: true } },
            //------------------------------------------------------------------------------------------------------------//

            //------------------------------------------------------------------------------------------------------------//
            // APPOINTMENT PATIENT:
            //------------------------------------------------------------------------------------------------------------//
            //Patient (Lookup & Unwind):
            { $lookup: {
                from: 'users',
                localField: 'appointment.fk_patient',
                foreignField: '_id',
                as: 'patient',
            }},
            { $unwind: { path: "$patient", preserveNullAndEmptyArrays: true } },

            //Patient -> Person (Lookup & Unwind):
            { $lookup: {
                from: 'people',
                localField: 'patient.fk_person',
                foreignField: '_id',
                as: 'patient.person',
            }},
            { $unwind: { path: "$patient.person", preserveNullAndEmptyArrays: true } },
            //------------------------------------------------------------------------------------------------------------//

            //------------------------------------------------------------------------------------------------------------//
            // APPOINTMENT ATTACHED FILES:
            //------------------------------------------------------------------------------------------------------------//
            //Attached files lookup [Array]:
            { $lookup: {
                from: 'files',
                localField: 'appointment.attached_files',
                foreignField: '_id',
                as: 'appointment.attached_files'
            }},
            //------------------------------------------------------------------------------------------------------------//

            //Equipment (Lookup & Unwind):
            { $lookup: {
                from: 'equipments',
                localField: 'fk_equipment',
                foreignField: '_id',
                as: 'equipment',
            }},
            { $unwind: { path: "$equipment", preserveNullAndEmptyArrays: true } },

            //Procedure (Lookup & Unwind):
            { $lookup: {
                from: 'procedures',
                localField: 'fk_procedure',
                foreignField: '_id',
                as: 'procedure',
            }},
            { $unwind: { path: "$procedure", preserveNullAndEmptyArrays: true } },
            
            //Procedure -> Modality (Lookup & Unwind):
            { $lookup: {
                from: 'modalities',
                localField: 'procedure.fk_modality',
                foreignField: '_id',
                as: 'modality',
            }},
            { $unwind: { path: "$modality", preserveNullAndEmptyArrays: true } },

            //Injection user (Lookup & Unwind):
            { $lookup: {
                from: 'users',
                localField: 'injection.injection_user',
                foreignField: '_id',
                as: 'injection.injection_user',
            }},
            { $unwind: { path: "$injection.injection_user", preserveNullAndEmptyArrays: true } },

            //Injection user (User) -> People (Lookup & Unwind):
            { $lookup: {
                from: 'people',
                localField: 'injection.injection_user.fk_person',
                foreignField: '_id',
                as: 'injection.injection_user.person',
            }},
            { $unwind: { path: "$injection.injection_user.person", preserveNullAndEmptyArrays: true } },

            //PET-CT | Laboratory user (Lookup & Unwind):
            { $lookup: {
                from: 'users',
                localField: 'injection.pet_ct.laboratory_user',
                foreignField: '_id',
                as: 'injection.pet_ct.laboratory_user',
            }},
            { $unwind: { path: "$injection.pet_ct.laboratory_user", preserveNullAndEmptyArrays: true } },

            //PET-CT | Laboratory user (User) -> People (Lookup & Unwind):
            { $lookup: {
                from: 'people',
                localField: 'injection.pet_ct.laboratory_user.fk_person',
                foreignField: '_id',
                as: 'injection.pet_ct.laboratory_user.person',
            }},
            { $unwind: { path: "$injection.pet_ct.laboratory_user.person", preserveNullAndEmptyArrays: true } },

            //Acquisition console technician Users (Lookup & Unwind):
            { $lookup: {
                from: 'users',
                localField: 'acquisition.console_technician',
                foreignField: '_id',
                as: 'acquisition.console_technician',
            }},
            { $unwind: { path: "$acquisition.console_technician", preserveNullAndEmptyArrays: true } },

            //Acquisition console technician (User) -> People (Lookup & Unwind):
            { $lookup: {
                from: 'people',
                localField: 'acquisition.console_technician.fk_person',
                foreignField: '_id',
                as: 'acquisition.console_technician.person',
            }},
            { $unwind: { path: "$acquisition.console_technician.person", preserveNullAndEmptyArrays: true } },

            //------------------------------------------------------------------------------------------------------------//
            // REMOVE DUPLICATED VALUES (SET DEFAULT PROJECTION):
            // Important note: Request project replaces the aggregation projection (This prevent mix content proj error).
            //------------------------------------------------------------------------------------------------------------//
            { $project: {
                //Custom project:
                'appointment.study_iuid' : 1
            }},
            
            //Add performing _id match condition in performing aggregate:
            { '$match' : { _id: new mongoose.Types.ObjectId(fk_performing) } }
        ];

        let studyUID;
        try {
            const [study] = await performing.Model.aggregate(aggregate).exec();
            studyUID = study?.appointment?.study_iuid;
        } catch (err) {
            return mainServices.sendError(res, currentLang.db.query_error, err);
        }

        if(!studyUID){
            return res.status(200).send({ success: false, message: 'wezen: ' + currentLang.db.query_no_data });
        }

        let token;
        try {
            token = jwt.sign({
                sub: req.decoded.sub.toString(),
                iat: Date.now() / 1000,
                aud: 'wezen'
            }, mainSettings.AUTH_JWT_SECRET, { expiresIn: '5m' });
        } catch {
            return res.status(500).send({ success: false, message: 'wezen - studyToken | ' + currentLang.jwt.sign_error });
        }

        // Request only the first instance and use the lightweight Weasis manifest.
        const checkPath = 'http://' + mainSettings.wezen.host + ':' + mainSettings.wezen.port + '/studyToken?accessType=weasis.xml&token=' + token + '&StudyInstanceUID=' + studyUID + '&max=1';
        const signal = AbortSignal.timeout(wezenTimeoutMs);
        let manifest;
        try {
            const xml = await mainServices.httpClientGETRequest(checkPath, {
                signal,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            const result = await mainServices.XMLStringToJSON(xml);
            manifest = result?.manifest;
            if(manifest !== '' && (!manifest || typeof manifest !== 'object')){
                throw new Error('Invalid Wezen manifest');
            }
        } catch {
            const status = signal.aborted ? 504 : 502;
            const message = signal.aborted ? 'Wezen study lookup timed out.' : 'Wezen study lookup failed.';
            mainServices.sendConsoleMessage('WARN', message);
            return res.status(status).send({ success: false, message });
        }

        if(!Object.hasOwn(manifest.arcQuery?.[0] ?? {}, 'Patient')){
            return res.status(200).send({ success: false, message: 'wezen | pacs: ' + currentLang.db.query_no_data });
        }

        let wezenPath;
        switch(accessType){
            case 'ohif':
                wezenPath = 'http://' + mainSettings.ip_server + ':' + mainSettings.sirius_frontend.port + '/dcm-viewer/viewer/dicomjson?url=http%3A%2F%2F' + mainSettings.ip_server + '%3A' + mainSettings.wezen.port + '%2FstudyToken%3FaccessType%3Dohif%26token%3D' + token + '%26StudyInstanceUID%3D' + studyUID;
                break;
            case 'weasis':
                wezenPath = 'http://' + mainSettings.ip_server + ':' + mainSettings.wezen.port + '/studyToken?accessType=weasis.xml&token=' + token + '&StudyInstanceUID=' + studyUID + '&proxyURI=http://' + mainSettings.ip_server + ':' + mainSettings.wezen.port + '/wado';
                break;
            case 'dicom.zip':
                wezenPath = 'http://' + mainSettings.ip_server + ':' + mainSettings.wezen.port + '/studyToken?accessType=dicom.zip&token=' + token + '&StudyInstanceUID=' + studyUID;
                break;
        }

        return res.status(200).send({ success: true, path: wezenPath });
    }

    return res.status(400).send({ success: false, message: currentLang.http.bad_request });
}
//--------------------------------------------------------------------------------------------------------------------//
