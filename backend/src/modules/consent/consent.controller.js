const service = require("./consent.service");

const createConsent = async (req, res) => {
    try {
        const consent =
            await service.createConsent(
                req.user.id,
                req.body
            );

        return res.status(201).json({
            success: true,
            data: consent
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getMyConsents = async (req, res) => {
    try {
        const consents =
            await service.getMyConsents(
                req.user.id
            );

        return res.status(200).json({
            success: true,
            data: consents
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const revokeConsent = async (req, res) => {
    try {
        const { consentId } = req.params;

        const consent =
            await service.revokeConsent(
                req.user.id,
                consentId
            );

        return res.status(200).json({
            success: true,
            data: consent
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getAuditLogs = async (req, res) => {
    try {
        const logs =
            await service.getAuditLogs();

        return res.status(200).json({
            success: true,
            data: logs
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getConsentAuditLogs = async (req, res) => {
    try {
        const { consentId } = req.params;

        const logs =
            await service.getConsentAuditLogs(
                req.user.id,
                consentId
            );

        return res.status(200).json({
            success: true,
            data: logs
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createConsent,
    getMyConsents,
    revokeConsent,
    getAuditLogs,
    getConsentAuditLogs
};