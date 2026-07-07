const express = require("express");
const router = express.Router();

const controller = require("./hospital.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

// --------------------
// Public APIs
// --------------------

// Get all hospitals
router.get(
    "/",
    controller.getHospitals
);

// BUG 9 — Nearby hospital search (lat/lng/radius)
// MUST be before /:hospitalId to prevent route conflict
router.get(
    "/nearby",
    controller.getNearbyHospitals
);

// IMPORTANT: profile route must come BEFORE /:hospitalId
router.get(
    "/profile",
    authMiddleware,
    roleMiddleware("HOSPITAL_ADMIN"),
    controller.getMyHospital
);

// Get single hospital by ID
router.get(
    "/:hospitalId",
    controller.getHospital
);

// Get bed availability for a hospital
router.get(
    "/:hospitalId/bed-status",
    controller.getHospitalBedStatus
);

// --------------------
// Hospital Admin APIs
// --------------------

// Update hospital profile
router.patch(
    "/profile",
    authMiddleware,
    roleMiddleware("HOSPITAL_ADMIN"),
    controller.updateHospitalProfile
);

// Update hospital resources
router.patch(
    "/resources",
    authMiddleware,
    roleMiddleware("HOSPITAL_ADMIN"),
    controller.updateHospitalResources
);

module.exports = router;