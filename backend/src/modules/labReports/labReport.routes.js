const express = require("express");
const router = express.Router();

const controller =
    require("./labReport.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

const upload =
    require("../../utils/labReportUpload");

// LAB_TECHNICIAN uploads report
router.post(
    "/upload",
    authMiddleware,
    roleMiddleware("LAB_TECHNICIAN"),
    upload.single("report"),
    controller.uploadLabReport
);

// Patient views own reports
router.get(
    "/my",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.getMyReports
);

// Doctor views patient's reports
router.get(
    "/patient/:patientId",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.getPatientReports
);


// View single report
router.get(
    "/:reportId",
    authMiddleware,
    controller.getLabReport
);

module.exports = router;