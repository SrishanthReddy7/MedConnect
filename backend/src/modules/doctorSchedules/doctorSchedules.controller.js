const service = require("./doctorSchedules.service");

const createSchedule = async (req, res) => {
    try {
        const userId = req.user.id;

        const schedule =
            await service.createSchedule(
                userId,
                req.body
            );

        // BUG 7 — auto generate slots for next 30 days (non-blocking)
        service.generateSlotsFromSchedule(schedule).catch(err =>
            console.error("Auto slot generation failed:", err.message)
        );

        return res.status(201).json({
            success: true,
            data: schedule,
            message: "Schedule created. Slots being generated for next 30 days."
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getMySchedules = async (req, res) => {
    try {
        const userId = req.user.id;

        const schedules =
            await service.getMySchedules(userId);

        return res.status(200).json({
            success: true,
            data: schedules
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const updateSchedule = async (req, res) => {
    try {
        const { scheduleId } = req.params;

        const schedule =
            await service.updateSchedule(
                scheduleId,
                req.body
            );

        return res.status(200).json({
            success: true,
            data: schedule
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const deleteSchedule = async (req, res) => {
    try {
        const { scheduleId } = req.params;

        const schedule =
            await service.deleteSchedule(scheduleId);

        return res.status(200).json({
            success: true,
            data: schedule
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createSchedule,
    getMySchedules,
    updateSchedule,
    deleteSchedule
};