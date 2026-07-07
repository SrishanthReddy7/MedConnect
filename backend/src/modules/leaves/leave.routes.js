const express = require("express");
const router = express.Router();

const controller = require("./leave.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

// ── Admin routes MUST be declared BEFORE /:doctorId ──
// Otherwise Express matches "/admin/pending" as doctorId="admin"

// Admin: list pending leaves for their hospital
router.get(
    "/admin/pending",
    authMiddleware,
    roleMiddleware("HOSPITAL_ADMIN", "SUPER_ADMIN"),
    controller.getPendingLeaves
);

// Admin: approve a leave
router.patch(
    "/admin/:leaveId/approve",
    authMiddleware,
    roleMiddleware("HOSPITAL_ADMIN", "SUPER_ADMIN"),
    controller.approveLeave
);

// Admin: reject a leave
router.patch(
    "/admin/:leaveId/reject",
    authMiddleware,
    roleMiddleware("HOSPITAL_ADMIN", "SUPER_ADMIN"),
    controller.rejectLeave
);

// Doctor: apply for leave
router.post(
    "/",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.applyLeave
);

// Anyone (authenticated): get a doctor's leaves by doctorId
router.get(
    "/:doctorId",
    authMiddleware,
    controller.getDoctorLeaves
);

module.exports = router;