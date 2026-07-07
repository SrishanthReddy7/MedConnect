const express = require("express");
const router = express.Router();

const controller = require("./prescription.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const authorizeRoles =
    require("../../middleware/role.middleware");

// Doctor creates prescription
router.post(
    "/",
    authMiddleware,
    authorizeRoles("DOCTOR"),
    controller.createPrescription
);

// Patient views own prescriptions
router.get(
    "/patient",
    authMiddleware,
    authorizeRoles("PATIENT"),
    controller.getPatientPrescriptions
);

// Pharmacy dashboard
router.get(
    "/pharmacy",
    authMiddleware,
    authorizeRoles("PHARMACIST"),
    controller.getPharmacyDashboard
);

// Pharmacist updates prescription status
router.patch(
    "/:prescriptionId/status",
    authMiddleware,
    authorizeRoles("PHARMACIST"),
    controller.updatePrescriptionStatus
);

// Get single prescription
router.get(
    "/:prescriptionId",
    authMiddleware,
    authorizeRoles(
        "DOCTOR",
        "PATIENT",
        "PHARMACIST"
    ),
    controller.getPrescription
);

module.exports = router;