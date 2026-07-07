const service = require("./admin.service");

const getDashboard = async (req, res) => {
    try {
        const dashboard =
            await service.getDashboardMetrics(
                req.user
            );

        return res.status(200).json({
            success: true,
            data: dashboard
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/* -------- Get all hospital appointments -------- */
const getHospitalAppointments = async (
    req,
    res
) => {
    try {
        const appointments =
            await service.getHospitalAppointments(
                req.user
            );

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

/* -------- Update appointment status -------- */
const updateAppointmentStatus = async (
    req,
    res
) => {
    try {
        const { appointmentId } =
            req.params;

        const { status } = req.body;

        const appointment =
            await service.updateAppointmentStatus(
                req.user,
                appointmentId,
                status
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

/* ── BUG 8: Admin Patient Management ── */

const listPatients = async (req, res) => {
    try {
        const search = req.query.search || "";
        const patients = await service.listPatients(req.user, search);

        return res.status(200).json({
            success: true,
            data: patients
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const getPatient = async (req, res) => {
    try {
        const { patientId } = req.params;
        const patient = await service.getPatient(req.user, patientId);

        return res.status(200).json({
            success: true,
            data: patient
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

const togglePatientStatus = async (req, res) => {
    try {
        const { patientId } = req.params;
        const { isActive } = req.body;

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be boolean"
            });
        }

        const result = await service.togglePatientStatus(
            req.user,
            patientId,
            isActive
        );

        return res.status(200).json({
            success: true,
            data: result,
            message: `Patient ${isActive ? "activated" : "deactivated"} successfully`
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getDashboard,
    getHospitalAppointments,
    updateAppointmentStatus,
    listPatients,
    getPatient,
    togglePatientStatus
};