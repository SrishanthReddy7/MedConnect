const repo = require("./notification.repository");
const { sendEmail } = require("../../utils/emailService");
const { sendSMS } = require("../../utils/smsService");

// Create notification
const createNotification = async ({
    userId,
    title,
    message,
    type = "IN_APP",
    email = null,
    phone = null
}) => {
    // Always store in DB
    const notification = await repo.createNotification({
        userId,
        title,
        message,
        type
    });

    // Email simulation
    if (type === "EMAIL" && email) {
        try {
            await sendEmail(
                email,
                title,
                message
            );
        } catch (error) {
            console.error(
                "Email send failed:",
                error.message
            );
        }
    }

    // SMS simulation
    if (type === "SMS" && phone) {
        try {
            await sendSMS(
                phone,
                message
            );
        } catch (error) {
            console.error(
                "SMS send failed:",
                error.message
            );
        }
    }

    return notification;
};

// Get logged-in user's notifications
const getMyNotifications = async (userId) => {
    return repo.getNotificationsByUser(userId);
};

// Mark notification as read
const markAsRead = async (notificationId) => {
    return repo.markNotificationRead(notificationId);
};

/* ── BUG 10: Notification improvements ── */

// Return count of unread notifications for badge display
const getUnreadCount = async (userId) => {
    const count = await repo.countUnreadNotifications(userId);
    return { unreadCount: count };
};

// Mark all of the user's notifications as read
const markAllRead = async (userId) => {
    return repo.markAllNotificationsRead(userId);
};

module.exports = {
    createNotification,
    getMyNotifications,
    markAsRead,
    getUnreadCount,
    markAllRead
};