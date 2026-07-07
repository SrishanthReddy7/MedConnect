import axiosInstance from "./axios";

export const getDashboardMetrics = async () => {
    const response = await axiosInstance.get("/admin/dashboard");
    return response.data;
};

/* ── BUG 8: Patient Management ── */

export const getHospitalPatients = async (search = "") => {
    const response = await axiosInstance.get("/admin/patients", {
        params: search ? { search } : {}
    });
    return response.data;
};

export const getHospitalPatient = async (patientId) => {
    const response = await axiosInstance.get(`/admin/patients/${patientId}`);
    return response.data;
};

export const togglePatientStatus = async (patientId, isActive) => {
    const response = await axiosInstance.patch(
        `/admin/patients/${patientId}/status`,
        { isActive }
    );
    return response.data;
};

/* ── BUG 6: Leave Approval ── */

export const getPendingLeaves = async () => {
    const response = await axiosInstance.get("/leaves/admin/pending");
    return response.data;
};

export const approveLeave = async (leaveId) => {
    const response = await axiosInstance.patch(`/leaves/admin/${leaveId}/approve`);
    return response.data;
};

export const rejectLeave = async (leaveId) => {
    const response = await axiosInstance.patch(`/leaves/admin/${leaveId}/reject`);
    return response.data;
};

/* ── Admin appointments ── */

export const getHospitalAppointments = async () => {
    const response = await axiosInstance.get("/admin/appointments");
    return response.data;
};

export const updateAppointmentStatus = async (appointmentId, status) => {
    const response = await axiosInstance.patch(
        `/admin/appointments/${appointmentId}`,
        { status }
    );
    return response.data;
};