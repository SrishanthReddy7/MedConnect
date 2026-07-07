import axiosInstance from "./axios";

export const createPrescription = async (data) => {
    const response = await axiosInstance.post(
        "/prescriptions",
        data
    );
    return response.data;
};
