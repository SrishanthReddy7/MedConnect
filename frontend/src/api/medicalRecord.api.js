import axiosInstance from "./axios";

export const createMedicalRecord = async (data) => {
    const response = await axiosInstance.post(
        "/medical-records",
        data
    );
    return response.data;
};

export const getPatientRecords = async (patientId) => {
    const response = await axiosInstance.get(
        `/medical-records/patient/${patientId}`
    );
    return response.data;
};
