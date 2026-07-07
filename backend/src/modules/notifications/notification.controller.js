const service = require("./notification.service");

const getMyNotifications = async (req, res) => {
    try {
        const notifications =
            await service.getMyNotifications(req.user.id);

        return res.status(200).json({
            success: true,
            data: notifications
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const markAsRead = async (req, res) => {
    try {
        const { notificationId } = req.params;

        const result =
            await service.markAsRead(notificationId);

        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

/* ── BUG 10: Notification improvements ── */

const getUnreadCount = async (req, res) => {
    try {
        const result =
            await service.getUnreadCount(req.user.id);

        return res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const markAllRead = async (req, res) => {
    try {
        const result =
            await service.markAllRead(req.user.id);

        return res.status(200).json({
            success: true,
            data: result,
            message: "All notifications marked as read"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getMyNotifications,
    markAsRead,
    getUnreadCount,
    markAllRead
};