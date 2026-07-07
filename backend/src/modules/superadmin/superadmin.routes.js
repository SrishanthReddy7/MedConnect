const express = require("express");
const router = express.Router();

const controller = require("./superadmin.controller");
const authMiddleware = require("../../middleware/auth.middleware");
const roleMiddleware = require("../../middleware/role.middleware");

// ─── Public Routes ───────────────────────────────────────────

// Submit a new hospital onboarding request (Guest access)
router.post(
    "/onboarding/request",
    controller.submitOnboardingRequest
);

// ─── Protected Routes (SUPER_ADMIN Only) ──────────────────────

// Get dashboard metrics
router.get(
    "/dashboard",
    authMiddleware,
    roleMiddleware("SUPER_ADMIN"),
    controller.getDashboard
);

// Get onboarding requests list
router.get(
    "/onboarding",
    authMiddleware,
    roleMiddleware("SUPER_ADMIN"),
    controller.getOnboardingRequests
);

// Approve onboarding request
router.patch(
    "/onboarding/:id/approve",
    authMiddleware,
    roleMiddleware("SUPER_ADMIN"),
    controller.approveOnboarding
);

// Reject onboarding request
router.patch(
    "/onboarding/:id/reject",
    authMiddleware,
    roleMiddleware("SUPER_ADMIN"),
    controller.rejectOnboarding
);

// Manage Hospital Admins: list
router.get(
    "/admins",
    authMiddleware,
    roleMiddleware("SUPER_ADMIN"),
    controller.listAdmins
);

// Manage Hospital Admins: create
router.post(
    "/admins",
    authMiddleware,
    roleMiddleware("SUPER_ADMIN"),
    controller.createAdmin
);

// Manage Hospital Admins: toggle status (suspend/reactivate)
router.patch(
    "/admins/:id/status",
    authMiddleware,
    roleMiddleware("SUPER_ADMIN"),
    controller.toggleAdminStatus
);

// Manage Hospital Admins: reset password
router.patch(
    "/admins/:id/reset-password",
    authMiddleware,
    roleMiddleware("SUPER_ADMIN"),
    controller.resetAdminPassword
);

module.exports = router;
