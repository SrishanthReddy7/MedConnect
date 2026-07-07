import axiosInstance from "./axios";

export const getHospitalAppointments =
    async () => {
        const response =
            await axiosInstance.get(
                "/admin/appointments"
            );

        return response.data;
    };

export const updateAppointmentStatus =
    async (appointmentId, status) => {
        const response =
            await axiosInstance.patch(
                `/admin/appointments/${appointmentId}`,
                { status }
            );

        return response.data;
    };

// ── Doctor appointment functions ──────────────────────────

export const getDoctorAppointments = async () => {
    const response = await axiosInstance.get(
        "/appointments/doctor/my"
    );
    return response.data;
};

export const confirmAppointment = async (appointmentId) => {
    const response = await axiosInstance.patch(
        `/appointments/confirm/${appointmentId}`
    );
    return response.data;
};

export const checkInAppointment = async (appointmentId) => {
    const response = await axiosInstance.patch(
        `/appointments/checkin/${appointmentId}`
    );
    return response.data;
};

export const completeAppointment = async (appointmentId) => {
    const response = await axiosInstance.patch(
        `/appointments/complete/${appointmentId}`
    );
    return response.data;
};

export const markNoShow = async (appointmentId) => {
    const response = await axiosInstance.patch(
        `/appointments/no-show/${appointmentId}`
    );
    return response.data;
};

// ── Patient appointment functions ──────────────────────────

export const getAvailableSlots = async (doctorId) => {
    const response = await axiosInstance.get(
        `/appointments/slots/${doctorId}`
    );
    return response.data;
};

export const bookAppointment = async (data) => {
    const response = await axiosInstance.post(
        "/appointments/book",
        data
    );
    return response.data;
};

export const getMyPatientAppointments = async () => {
    const response = await axiosInstance.get("/appointments/my");
    return response.data;
};

export const cancelAppointment = async (appointmentId) => {
    const response = await axiosInstance.patch(
        `/appointments/cancel/${appointmentId}`
    );
    return response.data;
};

export const rescheduleAppointment = async (appointmentId, newSlotId) => {
    const response = await axiosInstance.patch(
        `/appointments/reschedule/${appointmentId}`,
        { newSlotId }
    );
    return response.data;
};

// ── Doctor slot management functions ──────────────────────────

export const getDoctorAllSlots = async () => {
    const response = await axiosInstance.get("/appointments/slots/my");
    return response.data;
};

export const createDoctorSlot = async (data) => {
    const response = await axiosInstance.post("/appointments/slots", data);
    return response.data;
};

export const blockDoctorSlot = async (slotId) => {
    const response = await axiosInstance.patch(
        `/appointments/slots/${slotId}/block`
    );
    return response.data;
};

export const deleteDoctorSlot = async (slotId) => {
    const response = await axiosInstance.delete(
        `/appointments/slots/${slotId}`
    );
    return response.data;
};

// ── Leave management functions ──────────────────────────

export const applyLeave = async (data) => {
    const response = await axiosInstance.post("/leaves", data);
    return response.data;
};

export const getDoctorLeaves = async (doctorId) => {
    const response = await axiosInstance.get(`/leaves/${doctorId}`);
    return response.data;
};