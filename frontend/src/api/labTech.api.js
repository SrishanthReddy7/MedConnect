import axiosInstance from "./axios";

// Lab tech views all lab orders
export const getAllLabOrders = async () => {
    const response = await axiosInstance.get(
        "/lab-orders/lab"
    );
    return response.data;
};

// Upload lab report (multipart/form-data)
export const uploadLabReport = async (formData) => {
    const response = await axiosInstance.post(
        "/lab-reports/upload",
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        }
    );
    return response.data;
};

// Get a single lab report
export const getLabReport = async (reportId) => {
    const response = await axiosInstance.get(
        `/lab-reports/${reportId}`
    );
    return response.data;
};

// Patient views own reports
export const getMyLabReports = async () => {
    const response = await axiosInstance.get(
        "/lab-reports/my"
    );
    return response.data;
};

// Doctor views a patient's reports
export const getPatientLabReports = async (patientId) => {
    const response = await axiosInstance.get(
        `/lab-reports/patient/${patientId}`
    );
    return response.data;
};

