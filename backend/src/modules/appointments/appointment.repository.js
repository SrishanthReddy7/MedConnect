const prisma = require("../../config/db");

const getAvailableSlotsByDoctor = async (doctorId) => {
    return prisma.appointmentSlot.findMany({
        where: {
            doctorId,
            status: "AVAILABLE"
        },
        orderBy: {
            startTime: "asc"
        }
    });
};

const findSlotById = async (slotId) => {
    return prisma.appointmentSlot.findUnique({
        where: { id: slotId }
    });
};

/**
 * BUG 2 FIX — Atomic booking transaction
 * Prevents double-booking race condition by verifying slot availability
 * and creating the appointment in a single atomic Prisma transaction.
 */
const bookAppointmentAtomically = async ({
    slotId,
    patientId,
    doctorId,
    hospitalId
}) => {
    return prisma.$transaction(async (tx) => {
        // Re-read slot inside transaction for consistent state
        const slot = await tx.appointmentSlot.findUnique({
            where: { id: slotId }
        });

        if (!slot || slot.status !== "AVAILABLE") {
            throw new Error("Slot already booked or unavailable");
        }

        // Create appointment
        const appointment = await tx.appointment.create({
            data: {
                slotId,
                patientId,
                doctorId,
                hospitalId,
                status: "PENDING"
            }
        });

        // Mark slot BOOKED
        await tx.appointmentSlot.update({
            where: { id: slotId },
            data: { status: "BOOKED" }
        });

        return appointment;
    });
};

const createAppointment = async (data) => {
    return prisma.appointment.create({
        data
    });
};

const updateSlotStatus = async (slotId, status) => {
    return prisma.appointmentSlot.update({
        where: { id: slotId },
        data: { status }
    });
};

const getAppointmentsByPatient = async (patientId) => {
    return prisma.appointment.findMany({
        where: { patientId },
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
            slot: true
        }
    });
};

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

const findAppointmentById = async (appointmentId) => {
    return prisma.appointment.findUnique({
        where: {
            id: appointmentId
        },
        include: {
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
            }
        }
    });
};

const updateAppointmentStatus = async (appointmentId, status) => {
    return prisma.appointment.update({
        where: {
            id: appointmentId
        },
        data: {
            status
        }
    });
};

const updateAppointment = async (appointmentId, data) => {
    return prisma.appointment.update({
        where: {
            id: appointmentId
        },
        data
    });
};

const getAppointmentsByDoctor = async (doctorId) => {
    return prisma.appointment.findMany({
        where: {
            doctorId
        },
        include: {
            patient: {
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true,
                            phone: true
                        }
                    }
                }
            },
            slot: true
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

// All slots for doctor slot-management UI (all statuses)
const getAllSlotsByDoctor = async (doctorId) => {
    return prisma.appointmentSlot.findMany({
        where: { doctorId },
        include: {
            appointment: {
                include: {
                    patient: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    fullName: true
                                }
                            }
                        }
                    }
                }
            }
        },
        orderBy: { startTime: "asc" }
    });
};

const createSlot = async (data) => {
    return prisma.appointmentSlot.create({ data });
};

const deleteSlot = async (slotId) => {
    return prisma.appointmentSlot.delete({
        where: { id: slotId }
    });
};

module.exports = {
    getAvailableSlotsByDoctor,
    getAllSlotsByDoctor,
    getAppointmentsByDoctor,
    findSlotById,
    bookAppointmentAtomically,
    createAppointment,
    createSlot,
    deleteSlot,
    updateSlotStatus,
    getAppointmentsByPatient,
    findPatientByUserId,
    findAppointmentById,
    updateAppointmentStatus,
    updateAppointment
};
