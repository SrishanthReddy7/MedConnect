import axiosInstance from "./axios";

export const getMyHospital = async () => {
    const response = await axiosInstance.get("/hospitals/profile");
    return response.data;
};

export const updateHospitalProfile = async (data) => {
    const response = await axiosInstance.patch("/hospitals/profile", data);
    return response.data;
};

export const updateHospitalResources = async (data) => {
    const response = await axiosInstance.patch("/hospitals/resources", data);
    return response.data;
};

export const getHospitals = async (city = "") => {
    const response = await axiosInstance.get("/hospitals", {
        params: city ? { city } : {}
    });
    return response.data;
};

/* BUG 9 — Nearby hospital search */
export const getNearbyHospitals = async (lat, lng, radius = 50) => {
    const response = await axiosInstance.get("/hospitals/nearby", {
        params: { lat, lng, radius }
    });
    return response.data;
};

export const getHospitalById = async (hospitalId) => {
    const response = await axiosInstance.get(`/hospitals/${hospitalId}`);
    return response.data;
};

export const getHospitalBedStatus = async (hospitalId) => {
    const response = await axiosInstance.get(`/hospitals/${hospitalId}/bed-status`);
    return response.data;
};