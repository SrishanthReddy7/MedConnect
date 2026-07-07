const prisma = require("../../config/db");

const getAllHospitals = async () => {
    return prisma.hospital.findMany({
        orderBy: {
            createdAt: "desc"
        }
    });
};

const getHospitalById = async (hospitalId) => {
    return prisma.hospital.findUnique({
        where: {
            id: hospitalId
        }
    });
};

const searchHospitals = async (city) => {
    return prisma.hospital.findMany({
        where: {
            city: {
                equals: city,
                mode: "insensitive"
            }
        }
    });
};

const updateHospital = async (hospitalId, data) => {
    return prisma.hospital.update({
        where: {
            id: hospitalId
        },
        data
    });
};

const getHospitalSpecialists = async (hospitalId) => {
    return prisma.doctor.findMany({
        where: {
            user: {
                hospitalId
            }
        },
        select: {
            specialization: true
        },
        distinct: ["specialization"]
    });
};

/* ── BUG 9: Nearby search ── */
const getHospitalsWithCoords = async () => {
    return prisma.hospital.findMany({
        where: {
            latitude: { not: null },
            longitude: { not: null }
        }
    });
};

module.exports = {
    getAllHospitals,
    getHospitalById,
    searchHospitals,
    updateHospital,
    getHospitalSpecialists,
    getHospitalsWithCoords
};