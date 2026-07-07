const prisma = require("../../config/db");

const doctorSelect = {
    user: {
        select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            role: true,
            isActive: true
        }
    },
    department: true
};

const getDoctorsByHospital = async (hospitalId) => {
    return prisma.doctor.findMany({
        where: {
            department: {
                hospitalId
            }
        },
        include: doctorSelect,
        orderBy: {
            createdAt: "desc"
        }
    });
};

const getDoctorById = async (doctorId) => {
    return prisma.doctor.findUnique({
        where: {
            id: doctorId
        },
        include: doctorSelect
    });
};

const searchDoctors = async ({
    specialization,
    hospitalId,
    departmentId
}) => {
    const where = {};

    if (specialization) {
        where.specialization = {
            equals: specialization,
            mode: "insensitive"
        };
    }

    if (departmentId) {
        where.departmentId = departmentId;
    }

    if (hospitalId) {
        where.department = {
            ...(where.department || {}),
            hospitalId
        };
    }

    return prisma.doctor.findMany({
        where,
        include: doctorSelect,
        orderBy: {
            createdAt: "desc"
        }
    });
};

const findDoctorByUserId = async (userId) => {
    return prisma.doctor.findUnique({
        where: {
            userId
        },
        include: {
            user: true
        }
    });
};


const updateDoctorProfile = async (doctorId, data) => {
    return prisma.doctor.update({
        where: {
            id: doctorId
        },
        data,
        include: doctorSelect
    });
};

const updateDoctorByAdmin = async (doctorId, data) => {
    return prisma.doctor.update({
        where: {
            id: doctorId
        },
        data,
        include: doctorSelect
    });
};

const deactivateDoctor = async (doctorId) => {
    const doctor = await prisma.doctor.findUnique({
        where: {
            id: doctorId
        }
    });

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    await prisma.user.update({
        where: {
            id: doctor.userId
        },
        data: {
            isActive: false
        }
    });

    return {
        message: "Doctor deactivated successfully"
    };
};

const findUserByEmail = async (email) => {
    return prisma.user.findUnique({
        where: { email }
    });
};

const findDoctorByLicense = async (licenseNumber) => {
    return prisma.doctor.findUnique({
        where: { licenseNumber }
    });
};

const findDepartmentById = async (id) => {
    return prisma.department.findUnique({
        where: { id }
    });
};

const createDoctor = async (userData, doctorData) => {
    return prisma.$transaction(async (tx) => {
        const user = await tx.user.create({
            data: userData
        });

        const doctor = await tx.doctor.create({
            data: {
                ...doctorData,
                userId: user.id
            },
            include: doctorSelect
        });

        return doctor;
    });
};

module.exports = {
    getDoctorsByHospital,
    getDoctorById,
    searchDoctors,
    findDoctorByUserId,
    updateDoctorProfile,
    updateDoctorByAdmin,
    deactivateDoctor,
    findUserByEmail,
    findDoctorByLicense,
    findDepartmentById,
    createDoctor
};