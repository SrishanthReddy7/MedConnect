const prisma = require("../../config/db");

const findPatientByUserId = async (userId) => {
    return prisma.patient.findUnique({
        where: {
            userId
        },
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    phone: true,
                    role: true
                }
            }
        }
    });
};

const updatePatient = async (patientId, data) => {
    return prisma.patient.update({
        where: {
            id: patientId
        },
        data,
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    phone: true,
                    role: true
                }
            }
        }
    });
};

module.exports = {
    findPatientByUserId,
    updatePatient
};