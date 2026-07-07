const service = require("./vital.service");

const createVital = async (req, res) => {
    try {
        const vital = await service.createVital(req.body);

        return res.status(201).json({
            success: true,
            data: vital
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getPatientVitals = async (req, res) => {
    try {
        const { patientId } = req.params;

        const vitals =
            await service.getPatientVitals(patientId);

        return res.status(200).json({
            success: true,
            data: vitals
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createVital,
    getPatientVitals
};