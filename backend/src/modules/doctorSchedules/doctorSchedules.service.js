const repo = require("./doctorSchedules.repository");
const doctorRepo = require("../doctors/doctor.repository");

const createSchedule = async (
    userId,
    {
        dayOfWeek,
        startTime,
        endTime,
        slotDuration
    }
) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    const weekdays = [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY"
    ];

    // FIXED: getDay instead of getUTCDay
    const actualDay = weekdays[start.getDay()];

    if (actualDay !== dayOfWeek) {
        throw new Error(
            `dayOfWeek mismatch. startTime belongs to ${actualDay}`
        );
    }

    if (start >= end) {
        throw new Error(
            "Start time must be before end time"
        );
    }

    const allowedDurations = [15, 30, 45, 60];

    if (!allowedDurations.includes(slotDuration)) {
        throw new Error("Invalid slot duration");
    }

    const existingSchedules =
        await repo.getSchedulesByDoctorAndDay(
            doctor.id,
            dayOfWeek
        );

    for (const schedule of existingSchedules) {
        const existingStart =
            new Date(schedule.startTime);

        const existingEnd =
            new Date(schedule.endTime);

        const hasOverlap =
            start < existingEnd &&
            end > existingStart;

        if (hasOverlap) {
            throw new Error(
                "Schedule overlaps with existing schedule"
            );
        }
    }

    return repo.createSchedule({
        doctorId: doctor.id,
        dayOfWeek,
        startTime: start,
        endTime: end,
        slotDuration
    });
};

const getMySchedules = async (userId) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    return repo.getSchedulesByDoctor(doctor.id);
};

const updateSchedule = async (
    scheduleId,
    data
) => {
    const schedule =
        await repo.findScheduleById(scheduleId);

    if (!schedule) {
        throw new Error("Schedule not found");
    }

    const start = new Date(data.startTime);
    const end = new Date(data.endTime);

    if (start >= end) {
        throw new Error(
            "Start time must be before end time"
        );
    }

    const allowedDurations = [15, 30, 45, 60];

    if (
        data.slotDuration &&
        !allowedDurations.includes(
            Number(data.slotDuration)
        )
    ) {
        throw new Error("Invalid slot duration");
    }

    const weekdays = [
        "SUNDAY",
        "MONDAY",
        "TUESDAY",
        "WEDNESDAY",
        "THURSDAY",
        "FRIDAY",
        "SATURDAY"
    ];

    // FIXED: getDay instead of getUTCDay
    const actualDay = weekdays[start.getDay()];

    if (actualDay !== data.dayOfWeek) {
        throw new Error(
            `dayOfWeek mismatch. startTime belongs to ${actualDay}`
        );
    }

    const existingSchedules =
        await repo.getSchedulesByDoctorAndDay(
            schedule.doctorId,
            data.dayOfWeek
        );

    for (const existing of existingSchedules) {
        // FIXED: safer comparison
        if (
            String(existing.id) ===
            String(scheduleId)
        ) {
            continue;
        }

        const existingStart =
            new Date(existing.startTime);

        const existingEnd =
            new Date(existing.endTime);

        const hasOverlap =
            start < existingEnd &&
            end > existingStart;

        if (hasOverlap) {
            throw new Error(
                "Schedule overlaps with existing schedule"
            );
        }
    }

    return repo.updateSchedule(
        scheduleId,
        {
            ...data,
            startTime: start,
            endTime: end,
            slotDuration: Number(
                data.slotDuration
            )
        }
    );
};

const deleteSchedule = async (scheduleId) => {
    const schedule =
        await repo.findScheduleById(scheduleId);

    if (!schedule) {
        throw new Error("Schedule not found");
    }

    return repo.updateSchedule(scheduleId, {
        isActive: false
    });
};

/**
 * BUG 7 FIX — Auto slot generation
 *
 * Given a schedule, generate appointment slots for the next 30 days
 * that fall on the schedule's dayOfWeek.
 * The schedule's startTime/endTime store TIME as part of a reference date —
 * we extract HH:MM and apply to each matching calendar day.
 *
 * Duplicates are skipped via an existing-slot lookup.
 */
const generateSlotsFromSchedule = async (schedule) => {
    const {
        id: scheduleId,
        doctorId,
        dayOfWeek,
        startTime,
        endTime,
        slotDuration
    } = schedule;

    const DAY_MAP = {
        SUNDAY: 0, MONDAY: 1, TUESDAY: 2, WEDNESDAY: 3,
        THURSDAY: 4, FRIDAY: 5, SATURDAY: 6
    };

    const targetDay = DAY_MAP[dayOfWeek];
    const startH = new Date(startTime).getHours();
    const startM = new Date(startTime).getMinutes();
    const endH = new Date(endTime).getHours();
    const endM = new Date(endTime).getMinutes();
    const durationMs = slotDuration * 60 * 1000;

    const now = new Date();
    const slotsToCreate = [];

    for (let d = 0; d <= 30; d++) {
        const day = new Date(now);
        day.setDate(now.getDate() + d);

        if (day.getDay() !== targetDay) continue;

        // Build start/end for this calendar day
        const slotStart = new Date(day);
        slotStart.setHours(startH, startM, 0, 0);

        const windowEnd = new Date(day);
        windowEnd.setHours(endH, endM, 0, 0);

        // Skip if entire window is in the past
        if (windowEnd <= now) continue;

        let cursor = new Date(slotStart);

        while (cursor < windowEnd) {
            const slotEnd = new Date(cursor.getTime() + durationMs);
            if (slotEnd > windowEnd) break;
            if (cursor > now) {
                slotsToCreate.push({
                    doctorId,
                    scheduleId,
                    startTime: new Date(cursor),
                    endTime: new Date(slotEnd),
                    status: "AVAILABLE"
                });
            }
            cursor = slotEnd;
        }
    }

    if (slotsToCreate.length === 0) return [];

    // Deduplicate against existing slots
    const existing = await repo.getExistingSlotTimes(doctorId);
    const existingSet = new Set(
        existing.map(s => new Date(s.startTime).toISOString())
    );

    const newSlots = slotsToCreate.filter(
        s => !existingSet.has(s.startTime.toISOString())
    );

    if (newSlots.length === 0) return [];

    return repo.bulkCreateSlots(newSlots);
};

module.exports = {
    createSchedule,
    getMySchedules,
    updateSchedule,
    deleteSchedule,
    generateSlotsFromSchedule
};
