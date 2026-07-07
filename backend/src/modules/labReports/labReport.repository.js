const prisma = require("../../config/db");

// Create lab report
const createLabReport = async (data) => {
    return prisma.labReport.create({
        data
    });
};

// Get report by id
const getLabReportById = async (reportId) => {
    return prisma.labReport.findUnique({
        where: {
            id: reportId
        },
        include: {
            labOrder: {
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
            },
            uploadedUser: {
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

// Find lab order
const getLabOrderById = async (labOrderId) => {
    return prisma.labOrder.findUnique({
        where: {
            id: labOrderId
        },
        include: {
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
            labReport: true
        }
    });
};

// Get reports for patient
const getReportsByPatient = async (patientId) => {
    return prisma.labReport.findMany({
        where: {
            labOrder: {
                patientId
            }
        },
        include: {
            labOrder: {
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
                    }
                }
            }
        },
        orderBy: {
            uploadedAt: "desc"
        }
    });
};

// Update lab order status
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

// Patient lookup
const findPatientByUserId = async (userId) => {
    return prisma.patient.findUnique({
        where: {
            userId
        }
    });
};

module.exports = {
    createLabReport,
    getLabReportById,
    getLabOrderById,
    getReportsByPatient,
    updateLabOrderStatus,
    findPatientByUserId
};