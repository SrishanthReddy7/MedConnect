import axiosInstance from "./axios";

// Appointments
export const getMyAppointments = async () => {
    const response = await axiosInstance.get(
        "/appointments/my"
    );
    return response.data;
};

// Medical Records — requires patientId from profile
export const getMyMedicalRecords = async (patientId) => {
    const response = await axiosInstance.get(
        `/medical-records/patient/${patientId}`
    );
    return response.data;
};

// Prescriptions
export const getMyPrescriptions = async () => {
    const response = await axiosInstance.get(
        "/prescriptions/patient"
    );
    return response.data;
};

// Lab Orders
export const getMyLabOrders = async () => {
    const response = await axiosInstance.get(
        "/lab-orders/my"
    );
    return response.data;
};

// Notifications
export const getMyNotifications = async () => {
    const response = await axiosInstance.get(
        "/notifications/my"
    );
    return response.data;
};

// Mark notification as read
export const markNotificationRead = async (notificationId) => {
    const response = await axiosInstance.patch(
        `/notifications/read/${notificationId}`
    );
    return response.data;
};

// Patient self profile
export const getMyPatientProfile = async () => {
    const response = await axiosInstance.get(
        "/patients/me"
    );
    return response.data;
};
