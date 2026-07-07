import axiosInstance from "./axios";

// Submit onboarding request (Public)
export const submitOnboardingRequest = async (data) => {
    const response = await axiosInstance.post("/superadmin/onboarding/request", data);
    return response.data;
};

// Get platform metrics & recent onboardings
export const getDashboard = async () => {
    const response = await axiosInstance.get("/superadmin/dashboard");
    return response.data;
};

// Get all onboarding requests
export const getOnboardingRequests = async () => {
    const response = await axiosInstance.get("/superadmin/onboarding");
    return response.data;
};

// Approve request
export const approveOnboarding = async (id) => {
    const response = await axiosInstance.patch(`/superadmin/onboarding/${id}/approve`);
    return response.data;
};

// Reject request
export const rejectOnboarding = async (id, remarks) => {
    const response = await axiosInstance.patch(`/superadmin/onboarding/${id}/reject`, { remarks });
    return response.data;
};

// List all hospital admins
export const getAdmins = async () => {
    const response = await axiosInstance.get("/superadmin/admins");
    return response.data;
};

// Create a new hospital admin
export const createAdmin = async (data) => {
    const response = await axiosInstance.post("/superadmin/admins", data);
    return response.data;
};

// Toggle status of a hospital admin (Suspend/Reactivate)
export const toggleAdminStatus = async (id, isActive) => {
    const response = await axiosInstance.patch(`/superadmin/admins/${id}/status`, { isActive });
    return response.data;
};

// Reset hospital admin password
export const resetAdminPassword = async (id, newPassword) => {
    const response = await axiosInstance.patch(`/superadmin/admins/${id}/reset-password`, { newPassword });
    return response.data;
};
