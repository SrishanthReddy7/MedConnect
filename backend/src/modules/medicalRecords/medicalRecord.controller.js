const service = require("./medicalRecord.service");

const createMedicalRecord = async (req, res) => {
    try {
        const userId = req.user.id;

        const record =
            await service.createMedicalRecord(
                userId,
                req.body
            );

        return res.status(201).json({
            success: true,
            data: record
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getMedicalRecord = async (req, res) => {
    try {
        const { recordId } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role; // BUG 1

        const record =
            await service.getMedicalRecord(
                recordId,
                userId,
                userRole
            );

        return res.status(200).json({
            success: true,
            data: record
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

const getPatientRecords = async (req, res) => {
    try {
        const { patientId } = req.params;
        const userId = req.user.id;
        const userRole = req.user.role; // BUG 1

        const records =
            await service.getPatientRecords(
                patientId,
                userId,
                userRole
            );

        return res.status(200).json({
            success: true,
            data: records
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createMedicalRecord,
    getMedicalRecord,
    getPatientRecords
};