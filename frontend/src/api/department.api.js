import axiosInstance from "./axios";

export const getDepartments = async () => {
    const response = await axiosInstance.get(
        "/departments"
    );
    return response.data;
};

export const getMyDepartments = async () => {
    const response = await axiosInstance.get(
        "/departments/admin/my"
    );
    return response.data;
};

export const createDepartment = async (data) => {
    const response = await axiosInstance.post(
        "/departments",
        data
    );
    return response.data;
};

export const updateDepartment = async (id, data) => {
    const response = await axiosInstance.patch(
        `/departments/${id}`,
        data
    );
    return response.data;
};

export const deleteDepartment = async (id) => {
    const response = await axiosInstance.delete(
        `/departments/${id}`
    );
    return response.data;
};