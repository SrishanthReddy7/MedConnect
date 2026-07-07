const repo = require("./admin.repository");
const prisma = require("../../config/db");

const getDashboardMetrics = async (user) => {
    if (!user.hospitalId) {
        throw new Error(
            "Hospital admin does not belong to any hospital"
        );
    }

    return repo.getDashboardMetrics(
        user.hospitalId
    );
};

/* -------- Get all hospital appointments -------- */
const getHospitalAppointments = async (user) => {
    if (!user.hospitalId) {
        throw new Error(
            "Hospital admin does not belong to any hospital"
        );
    }

    return repo.getHospitalAppointments(
        user.hospitalId
    );
};

/* -------- Admin updates appointment status -------- */
const updateAppointmentStatus = async (
    user,
    appointmentId,
    status
) => {
    if (!user.hospitalId) {
        throw new Error(
            "Hospital admin does not belong to any hospital"
        );
    }

    const appointment =
        await prisma.appointment.findUnique({
            where: {
                id: appointmentId
            }
        });

    if (!appointment) {
        throw new Error("Appointment not found");
    }

    if (
        appointment.hospitalId !==
        user.hospitalId
    ) {
        throw new Error(
            "Unauthorized appointment access"
        );
    }

    const allowedStatuses = [
        "PENDING",
        "CONFIRMED",
        "CANCELLED",
        "CHECKED_IN",
        "COMPLETED",
        "NO_SHOW"
    ];

    if (!allowedStatuses.includes(status)) {
        throw new Error(
            "Invalid appointment status"
        );
    }

    return repo.updateAppointmentStatus(
        appointmentId,
        status
    );
};

/* ── BUG 8: Admin Patient Management ── */

const listPatients = async (user, search = "") => {
    if (!user.hospitalId) {
        throw new Error("Admin has no hospital");
    }
    return repo.getHospitalPatients(user.hospitalId, search);
};

const getPatient = async (user, patientId) => {
    if (!user.hospitalId) {
        throw new Error("Admin has no hospital");
    }

    const patient = await repo.getPatientById(patientId);
    if (!patient) throw new Error("Patient not found");

    // Verify patient has appointment in this hospital
    const hasAppointment = await prisma.appointment.findFirst({
        where: { patientId, hospitalId: user.hospitalId }
    });

    if (!hasAppointment) {
        throw new Error("Patient not in your hospital");
    }

    return patient;
};

const togglePatientStatus = async (user, patientId, isActive) => {
    if (!user.hospitalId) {
        throw new Error("Admin has no hospital");
    }

    const patient = await repo.getPatientById(patientId);
    if (!patient) throw new Error("Patient not found");

    const hasAppointment = await prisma.appointment.findFirst({
        where: { patientId, hospitalId: user.hospitalId }
    });

    if (!hasAppointment) {
        throw new Error("Patient not in your hospital");
    }

    return repo.setPatientUserStatus(patient.user.id, isActive);
};

module.exports = {
    getDashboardMetrics,
    getHospitalAppointments,
    updateAppointmentStatus,
    listPatients,
    getPatient,
    togglePatientStatus
};