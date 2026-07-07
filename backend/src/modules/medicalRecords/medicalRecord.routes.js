const express = require("express");
const router = express.Router();

const controller =
    require("./medicalRecord.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

// Doctor creates medical record
router.post(
    "/",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.createMedicalRecord
);

// Get all records of patient
router.get(
    "/patient/:patientId",
    authMiddleware,
    controller.getPatientRecords
);

// Get single record
router.get(
    "/:recordId",
    authMiddleware,
    controller.getMedicalRecord
);

module.exports = router;