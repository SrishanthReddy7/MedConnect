const prisma = require("../../config/db");

const createDepartment = async (data) => {
    return prisma.department.create({
        data
    });
};

const getDepartments = async (hospitalId = null) => {
    return prisma.department.findMany({
        where: hospitalId
            ? { hospitalId }
            : {},
        include: {
            hospital: {
                select: {
                    id: true,
                    name: true
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

const getDepartmentsByHospital = async (hospitalId) => {
    return prisma.department.findMany({
        where: {
            hospitalId
        },
        include: {
            hospital: {
                select: {
                    id: true,
                    name: true
                }
            },
            doctors: true
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

const getDepartmentById = async (departmentId) => {
    return prisma.department.findUnique({
        where: {
            id: departmentId
        },
        include: {
            hospital: true,
            doctors: true
        }
    });
};

const updateDepartment = async (
    departmentId,
    data
) => {
    return prisma.department.update({
        where: {
            id: departmentId
        },
        data
    });
};

const deleteDepartment = async (
    departmentId
) => {
    return prisma.department.delete({
        where: {
            id: departmentId
        }
    });
};

module.exports = {
    createDepartment,
    getDepartments,
    getDepartmentsByHospital,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
};