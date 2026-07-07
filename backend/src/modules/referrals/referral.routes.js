const express = require("express");
const router = express.Router();

const controller =
    require("./referral.controller");

const authMiddleware =
    require("../../middleware/auth.middleware");

const roleMiddleware =
    require("../../middleware/role.middleware");

// Doctor creates referral
router.post(
    "/",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.createReferral
);

// Receiving doctor accepts referral
router.patch(
    "/:referralId/accept",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.acceptReferral
);

// Patient books appointment for referral
router.patch(
    "/:referralId/book",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.bookReferral
);

// Receiving doctor completes referral
router.patch(
    "/:referralId/complete",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.completeReferral
);

// Patient referral dashboard
router.get(
    "/my",
    authMiddleware,
    roleMiddleware("PATIENT"),
    controller.getMyReferrals
);

// Receiving doctor rejects referral
router.patch(
    "/:referralId/reject",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.rejectReferral
);

// Doctor views sent + received referrals
router.get(
    "/doctor",
    authMiddleware,
    roleMiddleware("DOCTOR"),
    controller.getDoctorReferrals
);

module.exports = router;