const prisma = require("../../config/db");

const createReferral = async (data) => {
    return prisma.referral.create({
        data
    });
};

const getReferralById = async (referralId) => {
    return prisma.referral.findUnique({
        where: {
            id: referralId
        },
        include: {
            referringDoctor: {
                include: {
                    user: true
                }
            },
            receivingDoctor: {
                include: {
                    user: true
                }
            },
            patient: {
                include: {
                    user: true
                }
            },
            appointment: true
        }
    });
};

const getReferralsByPatient = async (patientId) => {
    return prisma.referral.findMany({
        where: {
            patientId
        },
        include: {
            referringDoctor: {
                include: {
                    user: true
                }
            },
            receivingDoctor: {
                include: {
                    user: true
                }
            },
            appointment: true
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

const updateReferralStatus = async (
    referralId,
    status
) => {
    return prisma.referral.update({
        where: {
            id: referralId
        },
        data: {
            status
        }
    });
};

const attachAppointment = async (
    referralId,
    appointmentId
) => {
    return prisma.referral.update({
        where: {
            id: referralId
        },
        data: {
            appointmentId,
            status: "BOOKED"
        }
    });
};

const findPatientByUserId = async (userId) => {
    return prisma.patient.findUnique({
        where: {
            userId
        }
    });
};

const getReferralsByDoctor = async (doctorId) => {
    return prisma.referral.findMany({
        where: {
            OR: [
                { referringDoctorId: doctorId },
                { receivingDoctorId: doctorId }
            ]
        },
        include: {
            referringDoctor: {
                include: { user: true }
            },
            receivingDoctor: {
                include: { user: true }
            },
            patient: {
                include: { user: true }
            },
            appointment: true
        },
        orderBy: { createdAt: "desc" }
    });
};

module.exports = {
    createReferral,
    getReferralById,
    getReferralsByPatient,
    getReferralsByDoctor,
    updateReferralStatus,
    attachAppointment,
    findPatientByUserId
};