import axiosInstance from "./axios";

// Get all prescriptions (pharmacy dashboard)
export const getPharmacyPrescriptions = async () => {
    const response = await axiosInstance.get(
        "/prescriptions/pharmacy"
    );
    return response.data;
};

// Update prescription status
export const updatePrescriptionStatus = async (
    prescriptionId,
    status
) => {
    const response = await axiosInstance.patch(
        `/prescriptions/${prescriptionId}/status`,
        { status }
    );
    return response.data;
};
