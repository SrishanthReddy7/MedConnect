const prisma = require("../../config/db");

const createNotification = async (data) => {
    return prisma.notification.create({
        data
    });
};

const getNotificationsByUser = async (userId) => {
    return prisma.notification.findMany({
        where: {
            userId
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

const markNotificationRead = async (notificationId) => {
    return prisma.notification.update({
        where: {
            id: notificationId
        },
        data: {
            isRead: true,
            readAt: new Date()
        }
    });
};

/* ── BUG 10: Notification improvements ── */

const countUnreadNotifications = async (userId) => {
    return prisma.notification.count({
        where: {
            userId,
            isRead: false
        }
    });
};

const markAllNotificationsRead = async (userId) => {
    return prisma.notification.updateMany({
        where: {
            userId,
            isRead: false
        },
        data: {
            isRead: true,
            readAt: new Date()
        }
    });
};

module.exports = {
    createNotification,
    getNotificationsByUser,
    markNotificationRead,
    countUnreadNotifications,
    markAllNotificationsRead
};