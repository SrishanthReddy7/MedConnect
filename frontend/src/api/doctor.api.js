import axiosInstance from "./axios";

export const getDoctors = async () => {
    const response = await axiosInstance.get(
        "/doctors/admin/my"
    );

    return response.data;
};

export const createDoctor = async (data) => {
    const response = await axiosInstance.post(
        "/doctors",
        data
    );

    return response.data;
};

export const updateDoctor = async (id, data) => {
    const response = await axiosInstance.patch(
        `/doctors/admin/${id}`,
        data
    );

    return response.data;
};

export const deactivateDoctor = async (id) => {
    const response = await axiosInstance.patch(
        `/doctors/deactivate/${id}`
    );

    return response.data;
};

// ── Doctor self-service functions ─────────────────────

export const getMyDoctorProfile = async () => {
    const response = await axiosInstance.get(
        "/doctors/me"
    );
    return response.data;
};

export const updateMyDoctorProfile = async (data) => {
    const response = await axiosInstance.patch(
        "/doctors/profile",
        data
    );
    return response.data;
};

// ── Patient booking — public endpoints ─────────────────────────

export const getAllHospitals = async (city) => {
    const params = city ? { city } : {};
    const response = await axiosInstance.get("/hospitals", { params });
    return response.data;
};

export const getDoctorsByHospital = async (hospitalId) => {
    const response = await axiosInstance.get(
        `/doctors/hospital/${hospitalId}`
    );
    return response.data;
};

export const getDoctorById = async (doctorId) => {
    const response = await axiosInstance.get(`/doctors/${doctorId}`);
    return response.data;
};