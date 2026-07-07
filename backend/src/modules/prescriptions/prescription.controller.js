const service = require("./prescription.service");

// Doctor creates prescription
const createPrescription = async (req, res) => {
    try {
        const prescription =
            await service.createPrescription(
                req.user.id,
                req.body
            );

        return res.status(201).json({
            success: true,
            data: prescription
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// Get single prescription
const getPrescription = async (req, res) => {
    try {
        const { prescriptionId } = req.params;

        const prescription =
            await service.getPrescription(
                prescriptionId
            );

        return res.status(200).json({
            success: true,
            data: prescription
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

// Patient views own prescriptions
const getPatientPrescriptions = async (
    req,
    res
) => {
    try {
        const prescriptions =
            await service.getPatientPrescriptions(
                req.user.id
            );

        return res.status(200).json({
            success: true,
            data: prescriptions
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Pharmacy dashboard
const getPharmacyDashboard = async (
    req,
    res
) => {
    try {
        const prescriptions =
            await service.getPharmacyDashboard();

        return res.status(200).json({
            success: true,
            data: prescriptions
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Pharmacist updates prescription status
const updatePrescriptionStatus =
    async (req, res) => {
        try {
            const { prescriptionId } =
                req.params;

            const { status } = req.body;

            const prescription =
                await service.updatePrescriptionStatus(
                    prescriptionId,
                    status
                );

            return res.status(200).json({
                success: true,
                data: prescription
            });

        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
    };

module.exports = {
    createPrescription,
    getPrescription,
    getPatientPrescriptions,
    getPharmacyDashboard,
    updatePrescriptionStatus
};