const prisma = require("../../config/db");

const userSafeSelect = {
    id: true,
    fullName: true,
    email: true,
    phone: true,
    role: true
};

const createMedicalRecord = async (data) => {
    return prisma.medicalRecord.create({
        data
    });
};

const getMedicalRecordById = async (recordId) => {
    return prisma.medicalRecord.findUnique({
        where: {
            id: recordId
        },
        include: {
            patient: {
                include: {
                    user: {
                        select: userSafeSelect
                    }
                }
            },
            doctor: {
                include: {
                    user: {
                        select: userSafeSelect
                    }
                }
            },
            appointment: true
        }
    });
};

const getRecordsByPatient = async (patientId) => {
    return prisma.medicalRecord.findMany({
        where: {
            patientId
        },
        include: {
            doctor: {
                include: {
                    user: {
                        select: userSafeSelect
                    }
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

const getRecordsByPatientAndDoctor = async (
    patientId,
    doctorId
) => {
    return prisma.medicalRecord.findMany({
        where: {
            patientId,
            doctorId
        },
        include: {
            doctor: {
                include: {
                    user: {
                        select: userSafeSelect
                    }
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

module.exports = {
    createMedicalRecord,
    getMedicalRecordById,
    getRecordsByPatient,
    getRecordsByPatientAndDoctor
};