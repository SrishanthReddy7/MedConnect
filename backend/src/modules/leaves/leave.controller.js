const service = require("./leave.service");

const applyLeave = async (req, res) => {
    try {
        const {
            startDate,
            endDate,
            reason
        } = req.body;

        const userId = req.user.id;

        const leave = await service.applyLeave({
            userId,
            startDate,
            endDate,
            reason
        });

        return res.status(201).json({
            success: true,
            data: leave
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getDoctorLeaves = async (req, res) => {
    try {
        const { doctorId } = req.params;

        const leaves =
            await service.getDoctorLeaves(doctorId);

        return res.status(200).json({
            success: true,
            data: leaves
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

/* ── BUG 6: Admin approval handlers ── */

const getPendingLeaves = async (req, res) => {
    try {
        const leaves =
            await service.getPendingLeaves(req.user);

        return res.status(200).json({
            success: true,
            data: leaves
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const approveLeave = async (req, res) => {
    try {
        const { leaveId } = req.params;

        const leave =
            await service.approveLeave(leaveId, req.user);

        return res.status(200).json({
            success: true,
            data: leave,
            message: "Leave approved"
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const rejectLeave = async (req, res) => {
    try {
        const { leaveId } = req.params;

        const leave =
            await service.rejectLeave(leaveId, req.user);

        return res.status(200).json({
            success: true,
            data: leave,
            message: "Leave rejected"
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    applyLeave,
    getDoctorLeaves,
    getPendingLeaves,
    approveLeave,
    rejectLeave
};