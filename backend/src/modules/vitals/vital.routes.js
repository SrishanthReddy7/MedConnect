const express = require("express");
const router = express.Router();

const controller = require("./vital.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

// Only doctor can create vitals
router.post(
    "/",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.createVital
);

// Patient vitals history
router.get(
    "/patient/:patientId",
    controller.getPatientVitals
);

module.exports = router;