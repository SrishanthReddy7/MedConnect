const prisma = require("../../config/db");

const createLeave = async (data) => {
    return prisma.doctorLeave.create({
        data
    });
};

const getLeavesByDoctor = async (doctorId) => {
    return prisma.doctorLeave.findMany({
        where: {
            doctorId
        },
        orderBy: {
            startDate: "asc"
        }
    });
};

// BUG 6 FIX: only APPROVED leaves block appointments
const findLeaveForDoctorOnDate = async (doctorId, date) => {
    return prisma.doctorLeave.findFirst({
        where: {
            doctorId,
            status: "APPROVED",   // <-- only approved leaves block bookings
            startDate: {
                lte: date
            },
            endDate: {
                gte: date
            }
        }
    });
};

/* ── BUG 6: Admin approval workflow ── */

const getPendingLeaves = async (hospitalId) => {
    return prisma.doctorLeave.findMany({
        where: {
            status: "PENDING",
            doctor: {
                user: {
                    hospitalId
                }
            }
        },
        include: {
            doctor: {
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true
                        }
                    },
                    department: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

const approveLeave = async (leaveId, adminUserId) => {
    return prisma.doctorLeave.update({
        where: { id: leaveId },
        data: {
            status: "APPROVED",
            approvedBy: adminUserId
        }
    });
};

const rejectLeave = async (leaveId, adminUserId) => {
    return prisma.doctorLeave.update({
        where: { id: leaveId },
        data: {
            status: "REJECTED",
            approvedBy: adminUserId
        }
    });
};

const findLeaveById = async (leaveId) => {
    return prisma.doctorLeave.findUnique({
        where: { id: leaveId },
        include: {
            doctor: {
                include: {
                    user: { select: { hospitalId: true } }
                }
            }
        }
    });
};

module.exports = {
    createLeave,
    getLeavesByDoctor,
    findLeaveForDoctorOnDate,
    getPendingLeaves,
    approveLeave,
    rejectLeave,
    findLeaveById
};