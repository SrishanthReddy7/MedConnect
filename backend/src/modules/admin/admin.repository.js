const prisma = require("../../config/db");

const getDashboardMetrics = async (hospitalId) => {
    // Count unique patients based on appointments in this hospital
    const hospitalAppointments =
        await prisma.appointment.findMany({
            where: {
                hospitalId
            },
            select: {
                patientId: true
            }
        });

    const uniquePatients = new Set(
        hospitalAppointments.map(
            appointment => appointment.patientId
        )
    );

    const totalPatients = uniquePatients.size;

    const totalDoctors = await prisma.doctor.count({
        where: {
            user: {
                hospitalId
            }
        }
    });

    const totalAppointments =
        await prisma.appointment.count({
            where: {
                hospitalId
            }
        });

    const totalReferrals =
        await prisma.referral.count({
            where: {
                OR: [
                    {
                        referringDoctor: {
                            user: {
                                hospitalId
                            }
                        }
                    },
                    {
                        receivingDoctor: {
                            user: {
                                hospitalId
                            }
                        }
                    }
                ]
            }
        });

    const hospital =
        await prisma.hospital.findUnique({
            where: {
                id: hospitalId
            }
        });

    return {
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalReferrals,
        bedSummary: {
            general: {
                total: hospital.bedCountGeneral,
                occupied: hospital.bedOccupiedGeneral,
                available:
                    hospital.bedCountGeneral -
                    hospital.bedOccupiedGeneral
            },
            icu: {
                total: hospital.bedCountICU,
                occupied: hospital.bedOccupiedICU,
                available:
                    hospital.bedCountICU -
                    hospital.bedOccupiedICU
            },
            emergency: {
                total: hospital.bedCountEmergency,
                occupied:
                    hospital.bedOccupiedEmergency,
                available:
                    hospital.bedCountEmergency -
                    hospital.bedOccupiedEmergency
            }
        }
    };
};

/* ---------------- NEW ---------------- */

const getHospitalAppointments = async (hospitalId) => {
    return prisma.appointment.findMany({
        where: {
            hospitalId
        },
        include: {
            slot: true,
            patient: {
                include: {
                    user: true
                }
            },
            doctor: {
                include: {
                    user: true
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

const updateAppointmentStatus = async (
    appointmentId,
    status
) => {
    return prisma.appointment.update({
        where: {
            id: appointmentId
        },
        data: {
            status
        }
    });
};

/* ── BUG 8: Admin Patient Management ── */

const getHospitalPatients = async (hospitalId, search = "") => {
    return prisma.patient.findMany({
        where: {
            appointments: { some: { hospitalId } },
            ...(search ? {
                user: {
                    OR: [
                        { fullName: { contains: search, mode: "insensitive" } },
                        { email: { contains: search, mode: "insensitive" } }
                    ]
                }
            } : {})
        },
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    phone: true,
                    isActive: true,
                    createdAt: true
                }
            }
        },
        orderBy: { createdAt: "desc" }
    });
};

const getPatientById = async (patientId) => {
    return prisma.patient.findUnique({
        where: { id: patientId },
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    phone: true,
                    isActive: true,
                    createdAt: true
                }
            },
            appointments: {
                orderBy: { createdAt: "desc" },
                take: 5,
                include: {
                    slot: true,
                    doctor: {
                        include: {
                            user: { select: { fullName: true } }
                        }
                    }
                }
            }
        }
    });
};

const setPatientUserStatus = async (userId, isActive) => {
    return prisma.user.update({
        where: { id: userId },
        data: { isActive }
    });
};

module.exports = {
    getDashboardMetrics,
    getHospitalAppointments,
    updateAppointmentStatus,
    getHospitalPatients,
    getPatientById,
    setPatientUserStatus
};
