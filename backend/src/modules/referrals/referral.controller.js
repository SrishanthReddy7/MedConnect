const service = require("./referral.service");

const createReferral = async (req, res) => {
    try {
        const referral =
            await service.createReferral(
                req.user.id,
                req.body
            );

        return res.status(201).json({
            success: true,
            data: referral
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const acceptReferral = async (req, res) => {
    try {
        const { referralId } = req.params;

        const referral =
            await service.acceptReferral(
                req.user.id,
                referralId
            );

        return res.status(200).json({
            success: true,
            data: referral
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const bookReferral = async (req, res) => {
    try {
        const { referralId } = req.params;
        const { appointmentId } = req.body;

        const referral =
            await service.bookReferral(
                req.user.id,
                referralId,
                appointmentId
            );

        return res.status(200).json({
            success: true,
            data: referral
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const completeReferral = async (req, res) => {
    try {
        const { referralId } = req.params;

        const referral =
            await service.completeReferral(
                req.user.id,
                referralId
            );

        return res.status(200).json({
            success: true,
            data: referral
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getMyReferrals = async (req, res) => {
    try {
        const referrals =
            await service.getPatientReferrals(
                req.user.id
            );

        return res.status(200).json({
            success: true,
            data: referrals
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const rejectReferral = async (req, res) => {
    try {
        const { referralId } = req.params;

        const referral =
            await service.rejectReferral(
                req.user.id,
                referralId
            );

        return res.status(200).json({
            success: true,
            data: referral
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getDoctorReferrals = async (req, res) => {
    try {
        const referrals =
            await service.getDoctorReferrals(
                req.user.id
            );

        return res.status(200).json({
            success: true,
            data: referrals
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createReferral,
    acceptReferral,
    bookReferral,
    completeReferral,
    rejectReferral,
    getDoctorReferrals,
    getMyReferrals
};