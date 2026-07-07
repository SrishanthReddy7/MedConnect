const express = require("express");
const router = express.Router();

const controller = require("./doctor.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

// Advanced search filters (public)
router.get("/", controller.getDoctors);

// Admin-only doctors of logged-in hospital
router.get(
    "/admin/my",
    authMiddleware,
    roleMiddleware(
        "HOSPITAL_ADMIN",
        "SUPER_ADMIN"
    ),
    controller.getMyDoctors
);

// Existing hospital-based search
router.get(
    "/hospital/:hospitalId",
    controller.getDoctorsByHospital
);

// Update doctor profile (doctor)
router.patch(
    "/profile",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.updateDoctorProfile
);

// Admin update doctor
router.patch(
    "/admin/:doctorId",
    authMiddleware,
    roleMiddleware("HOSPITAL_ADMIN"),
    controller.updateDoctorByAdmin
);

// Admin deactivate doctor
router.patch(
    "/deactivate/:doctorId",
    authMiddleware,
    roleMiddleware("HOSPITAL_ADMIN"),
    controller.deactivateDoctor
);

// Admin create doctor
router.post(
    "/",
    authMiddleware,
    roleMiddleware("HOSPITAL_ADMIN"),
    controller.createDoctor
);

// Doctor self-profile (must be before /:doctorId to avoid param conflict)
router.get(
    "/me",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.getMyDoctorProfile
);

// Single doctor (public)
router.get("/:doctorId", controller.getDoctor);

module.exports = router;