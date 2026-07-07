const repo = require("./department.repository");

const createDepartment = async (
    user,
    { name, description }
) => {
    if (!user.hospitalId) {
        throw new Error(
            "Hospital admin is not linked to a hospital"
        );
    }

    return repo.createDepartment({
        hospitalId: user.hospitalId,
        name,
        description
    });
};

const getDepartments = async (hospitalId = null) => {
    return repo.getDepartments(hospitalId);
};

const getMyDepartments = async (user) => {
    if (!user.hospitalId) {
        throw new Error(
            "Hospital admin is not linked to a hospital"
        );
    }

    return repo.getDepartments(user.hospitalId);
};

const getDepartmentsByHospital = async (hospitalId) => {
    return repo.getDepartmentsByHospital(hospitalId);
};

const getDepartment = async (departmentId) => {
    const department =
        await repo.getDepartmentById(departmentId);

    if (!department) {
        throw new Error("Department not found");
    }

    return department;
};

const updateDepartment = async (
    user,
    departmentId,
    data
) => {
    const department =
        await repo.getDepartmentById(departmentId);

    if (!department) {
        throw new Error("Department not found");
    }

    if (
        user.role !== "SUPER_ADMIN" &&
        department.hospitalId !== user.hospitalId
    ) {
        throw new Error("Unauthorized");
    }

    return repo.updateDepartment(
        departmentId,
        data
    );
};

const deleteDepartment = async (
    user,
    departmentId
) => {
    const department =
        await repo.getDepartmentById(departmentId);

    if (!department) {
        throw new Error("Department not found");
    }

    if (
        user.role !== "SUPER_ADMIN" &&
        department.hospitalId !== user.hospitalId
    ) {
        throw new Error("Unauthorized");
    }

    if (
        department.doctors &&
        department.doctors.length > 0
    ) {
        throw new Error(
            "Cannot delete department with doctors assigned"
        );
    }

    return repo.deleteDepartment(departmentId);
};

module.exports = {
    createDepartment,
    getDepartments,
    getMyDepartments,
    getDepartmentsByHospital,
    getDepartment,
    updateDepartment,
    deleteDepartment
};