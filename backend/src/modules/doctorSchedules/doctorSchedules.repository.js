const prisma = require("../../config/db");

const createSchedule = async (data) => {
    return prisma.doctorSchedule.create({
        data
    });
};

const getSchedulesByDoctor = async (doctorId) => {
    return prisma.doctorSchedule.findMany({
        where: {
            doctorId,
            isActive: true
        },
        orderBy: {
            createdAt: "asc"
        }
    });
};

const findScheduleById = async (scheduleId) => {
    return prisma.doctorSchedule.findUnique({
        where: {
            id: scheduleId
        }
    });
};

const updateSchedule = async (scheduleId, data) => {
    return prisma.doctorSchedule.update({
        where: {
            id: scheduleId
        },
        data
    });
};

const getSchedulesByDoctorAndDay = async (
    doctorId,
    dayOfWeek
) => {
    return prisma.doctorSchedule.findMany({
        where: {
            doctorId,
            dayOfWeek,
            isActive: true
        }
    });
};

/* ── BUG 7: Auto slot generation helpers ── */

const getExistingSlotTimes = async (doctorId) => {
    return prisma.appointmentSlot.findMany({
        where: { doctorId },
        select: { startTime: true }
    });
};

const bulkCreateSlots = async (slots) => {
    return prisma.appointmentSlot.createMany({
        data: slots,
        skipDuplicates: true
    });
};

module.exports = {
    createSchedule,
    getSchedulesByDoctor,
    getSchedulesByDoctorAndDay,
    findScheduleById,
    updateSchedule,
    getExistingSlotTimes,
    bulkCreateSlots
};