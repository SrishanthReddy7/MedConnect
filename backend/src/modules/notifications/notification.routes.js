const express = require("express");
const router = express.Router();

const controller = require("./notification.controller");
const authMiddleware = require("../../middleware/auth.middleware");

router.get(
    "/my",
    authMiddleware,
    controller.getMyNotifications
);

router.patch(
    "/read/:notificationId",
    authMiddleware,
    controller.markAsRead
);

/* ── BUG 10: Notification improvements ── */

// Get unread notification count (for badge in navbar)
router.get(
    "/unread-count",
    authMiddleware,
    controller.getUnreadCount
);

// Mark ALL notifications as read in one call
router.patch(
    "/read-all",
    authMiddleware,
    controller.markAllRead
);

module.exports = router;