const prisma = require("../../config/db");

const createVitalRecord = async (data) => {
    return prisma.vitalRecord.create({
        data
    });
};

const getVitalsByPatient = async (patientId) => {
    return prisma.vitalRecord.findMany({
        where: {
            patientId
        },
        orderBy: {
            recordedAt: "desc"
        }
    });
};

module.exports = {
    createVitalRecord,
    getVitalsByPatient
};