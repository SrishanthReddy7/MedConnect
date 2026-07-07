const service = require("./hospital.service");

const getHospitals = async (req, res) => {
    try {
        const { city } = req.query;

        const hospitals =
            await service.getHospitals(city);

        return res.status(200).json({
            success: true,
            data: hospitals
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getHospital = async (req, res) => {
    try {
        const { hospitalId } = req.params;

        const hospital =
            await service.getHospital(hospitalId);

        return res.status(200).json({
            success: true,
            data: hospital
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

// NEW
const getMyHospital = async (req, res) => {
    try {
        const hospital =
            await service.getMyHospital(
                req.user.id
            );

        return res.status(200).json({
            success: true,
            data: hospital
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const updateHospitalProfile = async (req, res) => {
    try {
        const hospital =
            await service.updateHospitalProfile(
                req.user.id,
                req.body
            );

        return res.status(200).json({
            success: true,
            data: hospital
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const updateHospitalResources = async (req, res) => {
    try {
        const hospital =
            await service.updateHospitalResources(
                req.user.id,
                req.body
            );

        return res.status(200).json({
            success: true,
            data: hospital
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getHospitalBedStatus = async (req, res) => {
    try {
        const { hospitalId } = req.params;

        const hospital =
            await service.getHospital(hospitalId);

        return res.status(200).json({
            success: true,
            data: {
                generalBeds: hospital.bedCountGeneral,
                generalBedsAvailable: hospital.generalBedsAvailable,
                icuBeds: hospital.bedCountICU,
                icuBedsAvailable: hospital.icuBedsAvailable,
                emergencyBeds: hospital.bedCountEmergency,
                emergencyBedsAvailable: hospital.emergencyBedsAvailable,
                nicuBeds: hospital.bedCountNICU,
                nicuBedsAvailable: hospital.nicuBedsAvailable,
                operationTheatreTotal: hospital.operationTheatreTotal,
                operationTheatreAvailable: hospital.operationTheatreAvailable,
                ambulanceTotal: hospital.ambulanceTotal,
                ambulanceAvailable: hospital.ambulanceAvailable
            }
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

// BUG 9 — Nearby hospital search
const getNearbyHospitals = async (req, res) => {
    try {
        const { lat, lng, radius } = req.query;

        const hospitals =
            await service.findNearbyHospitals(lat, lng, radius ? Number(radius) : 50);

        return res.status(200).json({
            success: true,
            data: hospitals
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getHospitals,
    getHospital,
    getMyHospital,
    updateHospitalProfile,
    updateHospitalResources,
    getHospitalBedStatus,
    getNearbyHospitals
};