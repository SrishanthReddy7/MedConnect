const express = require("express");
const router = express.Router();

const controller = require("./admin.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

// Admin dashboard
router.get(
    "/dashboard",
    authMiddleware,
    roleMiddleware(
        "HOSPITAL_ADMIN",
        "SUPER_ADMIN"
    ),
    controller.getDashboard
);

// Get all appointments in hospital
router.get(
    "/appointments",
    authMiddleware,
    roleMiddleware(
        "HOSPITAL_ADMIN",
        "SUPER_ADMIN"
    ),
    controller.getHospitalAppointments
);

// Update appointment status
router.patch(
    "/appointments/:appointmentId",
    authMiddleware,
    roleMiddleware(
        "HOSPITAL_ADMIN",
        "SUPER_ADMIN"
    ),
    controller.updateAppointmentStatus
);

/* ── BUG 8: Patient Management Routes ── */

// List patients (with optional ?search= query)
router.get(
    "/patients",
    authMiddleware,
    roleMiddleware(
        "HOSPITAL_ADMIN",
        "SUPER_ADMIN"
    ),
    controller.listPatients
);

// Get single patient
router.get(
    "/patients/:patientId",
    authMiddleware,
    roleMiddleware(
        "HOSPITAL_ADMIN",
        "SUPER_ADMIN"
    ),
    controller.getPatient
);

// Activate / deactivate patient
router.patch(
    "/patients/:patientId/status",
    authMiddleware,
    roleMiddleware(
        "HOSPITAL_ADMIN",
        "SUPER_ADMIN"
    ),
    controller.togglePatientStatus
);

module.exports = router;