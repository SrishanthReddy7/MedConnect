import axiosInstance from "./axios";

export const createLabOrder = async (data) => {
    const response = await axiosInstance.post(
        "/lab-orders",
        data
    );
    return response.data;
};
