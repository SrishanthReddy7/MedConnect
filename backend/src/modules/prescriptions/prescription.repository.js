const prisma = require("../../config/db");

const createPrescription = async (data) => {
    return prisma.prescription.create({
        data
    });
};

const createPrescriptionItems = async (items) => {
    return prisma.prescriptionItem.createMany({
        data: items
    });
};

const getPrescriptionById = async (prescriptionId) => {
    return prisma.prescription.findUnique({
        where: {
            id: prescriptionId
        },
        include: {
            items: true,
            doctor: {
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
            },
            patient: {
                select: {
                    id: true,
                    bloodGroup: true,
                    chronicConditions: true,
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
            },
            medicalRecord: true
        }
    });
};

const getPrescriptionsByPatient = async (patientId) => {
    return prisma.prescription.findMany({
        where: {
            patientId
        },
        include: {
            items: true,
            doctor: {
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
            }
        },
        orderBy: {
            issuedAt: "desc"
        }
    });
};

// Pharmacy dashboard
const getAllPrescriptions = async () => {
    return prisma.prescription.findMany({
        include: {
            items: true,
            doctor: {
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
            },
            patient: {
                select: {
                    id: true,
                    bloodGroup: true,
                    chronicConditions: true,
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
            }
        },
        orderBy: {
            issuedAt: "desc"
        }
    });
};

// Fulfillment tracking
const updatePrescriptionStatus = async (
    prescriptionId,
    status
) => {
    return prisma.prescription.update({
        where: {
            id: prescriptionId
        },
        data: {
            status
        }
    });
};

// Auth helpers
const findPatientByUserId = async (userId) => {
    return prisma.patient.findUnique({
        where: {
            userId
        }
    });
};

const findDoctorByUserId = async (userId) => {
    return prisma.doctor.findUnique({
        where: {
            userId
        }
    });
};

module.exports = {
    createPrescription,
    createPrescriptionItems,
    getPrescriptionById,
    getPrescriptionsByPatient,
    getAllPrescriptions,
    updatePrescriptionStatus,
    findPatientByUserId,
    findDoctorByUserId
};