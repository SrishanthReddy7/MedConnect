import axiosInstance from "./axios";

export const getMySchedules = async () => {
    const response = await axiosInstance.get(
        "/doctor-schedules/my"
    );
    return response.data;
};

export const createSchedule = async (data) => {
    const response = await axiosInstance.post(
        "/doctor-schedules",
        data
    );
    return response.data;
};

export const updateSchedule = async (id, data) => {
    const response = await axiosInstance.patch(
        `/doctor-schedules/${id}`,
        data
    );
    return response.data;
};

export const deleteSchedule = async (id) => {
    const response = await axiosInstance.delete(
        `/doctor-schedules/${id}`
    );
    return response.data;
};
