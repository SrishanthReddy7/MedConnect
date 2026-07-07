import axiosInstance from "./axios";

export const createVital = async (data) => {
    const response = await axiosInstance.post(
        "/vitals",
        data
    );
    return response.data;
};
