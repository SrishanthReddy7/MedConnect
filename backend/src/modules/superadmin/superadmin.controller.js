const service = require("./superadmin.service");

// ─── Onboarding Requests ──────────────────────────────────────

const submitOnboardingRequest = async (req, res) => {
    try {
        const onboarding = await service.submitOnboardingRequest(req.body);
        return res.status(201).json({
            success: true,
            data: onboarding
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getOnboardingRequests = async (req, res) => {
    try {
        const requests = await service.listOnboardingRequests();
        return res.status(200).json({
            success: true,
            data: requests
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const approveOnboarding = async (req, res) => {
    try {
        const { id } = req.params;
        const result = await service.approveOnboarding(id);
        return res.status(200).json({
            success: true,
            data: result.hospital,
            message: "Hospital successfully onboarded and created"
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const rejectOnboarding = async (req, res) => {
    try {
        const { id } = req.params;
        const { remarks } = req.body;
        const result = await service.rejectOnboarding(id, remarks);
        return res.status(200).json({
            success: true,
            data: result,
            message: "Onboarding request rejected"
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ─── Hospital Admins Management ────────────────────────────────

const listAdmins = async (req, res) => {
    try {
        const admins = await service.listAdmins();
        return res.status(200).json({
            success: true,
            data: admins
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const createAdmin = async (req, res) => {
    try {
        const admin = await service.createAdmin(req.body);
        return res.status(201).json({
            success: true,
            data: admin
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const toggleAdminStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;
        
        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive parameter must be a boolean"
            });
        }

        const admin = await service.toggleAdminStatus(id, isActive);
        return res.status(200).json({
            success: true,
            data: admin,
            message: `Admin successfully ${isActive ? "activated" : "suspended"}`
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const resetAdminPassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { newPassword } = req.body;
        const result = await service.resetAdminPassword(id, newPassword);
        return res.status(200).json({
            success: true,
            message: result.message
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// ─── Dashboard Aggregations ────────────────────────────────────

const getDashboard = async (req, res) => {
    try {
        const data = await service.getDashboard();
        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    submitOnboardingRequest,
    getOnboardingRequests,
    approveOnboarding,
    rejectOnboarding,
    listAdmins,
    createAdmin,
    toggleAdminStatus,
    resetAdminPassword,
    getDashboard
};
