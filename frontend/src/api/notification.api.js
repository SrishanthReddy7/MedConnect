import axiosInstance from "./axios";

// Get all notifications for the logged-in user
export const getMyNotifications = async () => {
    const response = await axiosInstance.get("/notifications/my");
    return response.data;
};

// Mark a single notification as read
export const markNotificationRead = async (notificationId) => {
    const response = await axiosInstance.patch(
        `/notifications/read/${notificationId}`
    );
    return response.data;
};

/* BUG 10 — Notification improvements */

// Get unread count (for notification badge in nav)
export const getUnreadCount = async () => {
    const response = await axiosInstance.get("/notifications/unread-count");
    return response.data;
};

// Mark all notifications as read
export const markAllNotificationsRead = async () => {
    const response = await axiosInstance.patch("/notifications/read-all");
    return response.data;
};
