const express = require("express");
const router = express.Router();

const controller = require("./consent.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

// Patient grants consent
router.post(
    "/",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.createConsent
);

// Patient views own consents
router.get(
    "/",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.getMyConsents
);

// Patient revokes consent
router.patch(
    "/:consentId/revoke",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.revokeConsent
);

// Audit logs (admin - protected)
router.get(
    "/audit/logs",
    authMiddleware,
    controller.getAuditLogs
);

// Patient views audit trail for a specific consent
router.get(
    "/audit/:consentId",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.getConsentAuditLogs
);

module.exports = router;