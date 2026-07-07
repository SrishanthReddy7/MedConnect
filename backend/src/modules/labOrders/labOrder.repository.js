const prisma = require("../../config/db");

// Create new lab order
const createLabOrder = async (data) => {
    return prisma.labOrder.create({
        data
    });
};

// Find lab order by id
const getLabOrderById = async (labOrderId) => {
    return prisma.labOrder.findUnique({
        where: {
            id: labOrderId
        },
        include: {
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
            medicalRecord: true,
            labReport: true
        }
    });
};

// Patient dashboard — all own lab orders
const getLabOrdersByPatient = async (patientId) => {
    return prisma.labOrder.findMany({
        where: {
            patientId
        },
        include: {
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
            medicalRecord: true,
            labReport: true
        },
        orderBy: {
            orderedAt: "desc"
        }
    });
};

// Update status
const updateLabOrderStatus = async (
    labOrderId,
    status
) => {
    return prisma.labOrder.update({
        where: {
            id: labOrderId
        },
        data: {
            status
        }
    });
};

// Patient lookup for auth validation
const findPatientByUserId = async (userId) => {
    return prisma.patient.findUnique({
        where: {
            userId
        }
    });
};

// Doctor lookup for auth validation
const findDoctorByUserId = async (userId) => {
    return prisma.doctor.findUnique({
        where: {
            userId
        }
    });
};

// Lab tech dashboard — all non-cancelled orders
const getAllLabOrders = async () => {
    return prisma.labOrder.findMany({
        where: {
            status: { not: "CANCELLED" }
        },
        include: {
            doctor: {
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true
                        }
                    }
                }
            },
            patient: {
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true
                        }
                    }
                }
            },
            labReport: true
        },
        orderBy: { orderedAt: "desc" }
    });
};

module.exports = {
    createLabOrder,
    getLabOrderById,
    getLabOrdersByPatient,
    getAllLabOrders,
    updateLabOrderStatus,
    findPatientByUserId,
    findDoctorByUserId
};