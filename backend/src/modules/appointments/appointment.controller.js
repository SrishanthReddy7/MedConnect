const service = require("./appointment.service");

const getAvailableSlots = async (req, res) => {
    try {
        const { doctorId } = req.params;

        const slots = await service.getAvailableSlots(doctorId);

        res.status(200).json({
            success: true,
            data: slots
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const bookAppointment = async (req, res) => {
    try {
        const { slotId, doctorId, hospitalId } = req.body;

        const appointment = await service.bookAppointment({
            slotId,
            doctorId,
            hospitalId,
            userId: req.user.id   // comes from JWT
        });

        res.status(201).json({
            success: true,
            data: appointment
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getMyAppointments = async (req, res) => {
    try {
        const patient = await require("./appointment.repository")
            .findPatientByUserId(req.user.id);

        const appointments = await service.getMyAppointments(patient.id);

        res.status(200).json({
            success: true,
            data: appointments
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const cancelAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;

        const result = await service.cancelAppointment(
            appointmentId,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const rescheduleAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { newSlotId } = req.body;

        const result =
            await service.rescheduleAppointment(
                appointmentId,
                newSlotId,
                req.user.id
            );

        return res.status(200).json({
            success: true,
            data: result
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const confirmAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;

        const appointment =
            await service.confirmAppointment(
                appointmentId,
                req.user.id  // BUG 4 — ownership check
            );

        res.status(200).json({
            success: true,
            data: appointment
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const checkInAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;

        const appointment =
            await service.checkInAppointment(
                appointmentId,
                req.user.id  // BUG 4 — ownership check
            );

        res.status(200).json({
            success: true,
            data: appointment
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const completeAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;

        const appointment =
            await service.completeAppointment(
                appointmentId,
                req.user.id  // BUG 4 — ownership check
            );

        res.status(200).json({
            success: true,
            data: appointment
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const markNoShow = async (req, res) => {
    try {
        const { appointmentId } = req.params;

        const appointment =
            await service.markNoShow(
                appointmentId,
                req.user.id  // BUG 4 — ownership check
            );

        return res.status(200).json({
            success: true,
            data: appointment
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getDoctorAppointments = async (req, res) => {
    try {
        const appointments =
            await service.getDoctorAppointments(req.user.id);

        return res.status(200).json({
            success: true,
            data: appointments
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getDoctorAllSlots = async (req, res) => {
    try {
        const slots =
            await service.getDoctorAllSlots(req.user.id);

        return res.status(200).json({
            success: true,
            data: slots
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const blockSlot = async (req, res) => {
    try {
        const { slotId } = req.params;
        const slot = await service.blockSlot(slotId, req.user.id);

        return res.status(200).json({
            success: true,
            data: slot
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const createDoctorSlot = async (req, res) => {
    try {
        const slot = await service.createDoctorSlot(
            req.user.id,
            req.body
        );

        return res.status(201).json({
            success: true,
            data: slot
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const deleteDoctorSlot = async (req, res) => {
    try {
        const { slotId } = req.params;
        await service.deleteDoctorSlot(slotId, req.user.id);

        return res.status(200).json({
            success: true,
            message: "Slot deleted"
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAvailableSlots,
    getDoctorAllSlots,
    getDoctorAppointments,
    bookAppointment,
    getMyAppointments,
    cancelAppointment,
    rescheduleAppointment,
    confirmAppointment,
    checkInAppointment,
    completeAppointment,
    markNoShow,
    blockSlot,
    createDoctorSlot,
    deleteDoctorSlot
};