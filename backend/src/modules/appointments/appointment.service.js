const repo = require("./appointment.repository");
const notificationService = require("../notifications/notification.service");
const leaveService = require("../leaves/leave.service");

const getAvailableSlots = async (doctorId) => {
    return repo.getAvailableSlotsByDoctor(doctorId);
};

const bookAppointment = async ({ slotId, userId, doctorId, hospitalId }) => {
    // Read slot BEFORE transaction for preliminary checks
    const slot = await repo.findSlotById(slotId);

    if (!slot) {
        throw new Error("Slot not found");
    }

    // BUG 3 FIX — reject past slots
    if (new Date(slot.startTime) < new Date()) {
        throw new Error("Cannot book past appointment slots");
    }

    const leave =
        await leaveService.isDoctorOnLeave(
            doctorId,
            slot.startTime
        );

    if (leave) {
        throw new Error(
            "Doctor is on leave for selected slot"
        );
    }

    const patient = await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient profile not found");
    }

    // BUG 2 FIX — atomic transaction prevents race condition / double booking
    const appointment = await repo.bookAppointmentAtomically({
        slotId,
        patientId: patient.id,
        doctorId,
        hospitalId
    });

    // IN-APP
    await notificationService.createNotification({
        userId,
        title: "Appointment Booked",
        message: "Your appointment has been booked successfully.",
        type: "IN_APP"
    });

    // EMAIL
    await notificationService.createNotification({
        userId,
        title: "Appointment Confirmation Email",
        message: "Your appointment has been booked successfully.",
        type: "EMAIL",
        email: patient.user?.email
    });

    // SMS
    await notificationService.createNotification({
        userId,
        title: "Appointment SMS Confirmation",
        message: "Appointment booked successfully.",
        type: "SMS",
        phone: patient.user?.phone
    });

    return appointment;
};

const getMyAppointments = async (patientId) => {
    return repo.getAppointmentsByPatient(patientId);
};

const cancelAppointment = async (appointmentId, userId) => {
    const appointment = await repo.findAppointmentById(appointmentId);

    if (!appointment) {
        throw new Error("Appointment not found");
    }

    const patient = await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient not found");
    }

    if (appointment.patientId !== patient.id) {
        throw new Error("Unauthorized");
    }

    if (appointment.status === "CANCELLED") {
        throw new Error("Already cancelled");
    }

    await repo.updateAppointmentStatus(
        appointmentId,
        "CANCELLED"
    );

    await repo.updateSlotStatus(
        appointment.slotId,
        "AVAILABLE"
    );

    await notificationService.createNotification({
        userId,
        title: "Appointment Cancelled",
        message: "Your appointment has been cancelled.",
        type: "IN_APP"
    });

    await notificationService.createNotification({
        userId,
        title: "Appointment Cancellation Email",
        message: "Your appointment has been cancelled.",
        type: "EMAIL",
        email: patient.user?.email
    });

    return {
        message: "Appointment cancelled"
    };
};

const rescheduleAppointment = async (
    appointmentId,
    newSlotId,
    userId
) => {
    const appointment =
        await repo.findAppointmentById(appointmentId);

    if (!appointment) {
        throw new Error("Appointment not found");
    }

    const patient =
        await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient not found");
    }

    if (appointment.patientId !== patient.id) {
        throw new Error("Unauthorized");
    }

    const allowedStatuses = [
        "PENDING",
        "CONFIRMED",
        "RESCHEDULED"
    ];

    if (!allowedStatuses.includes(appointment.status)) {
        throw new Error(
            `Cannot reschedule appointment in ${appointment.status} status`
        );
    }

    const newSlot =
        await repo.findSlotById(newSlotId);

    if (!newSlot) {
        throw new Error("New slot not found");
    }

    if (newSlot.status !== "AVAILABLE") {
        throw new Error("New slot already booked");
    }

    await repo.updateSlotStatus(
        appointment.slotId,
        "AVAILABLE"
    );

    await repo.updateSlotStatus(
        newSlotId,
        "BOOKED"
    );

    const updatedAppointment =
        await repo.updateAppointment(
            appointmentId,
            {
                slotId: newSlotId,
                doctorId: newSlot.doctorId,
                status: "RESCHEDULED"
            }
        );

    await notificationService.createNotification({
        userId,
        title: "Appointment Rescheduled",
        message: "Your appointment has been rescheduled.",
        type: "IN_APP"
    });

    return updatedAppointment;
};

// BUG 4 FIX — ownership check: doctor can only update their own appointments
const confirmAppointment = async (appointmentId, doctorUserId) => {
    const appointment = await repo.findAppointmentById(appointmentId);

    if (!appointment) {
        throw new Error("Appointment not found");
    }

    const doctor = await doctorRepo.findDoctorByUserId(doctorUserId);
    if (!doctor || appointment.doctorId !== doctor.id) {
        throw new Error("Unauthorized: not your appointment");
    }

    if (
        appointment.status !== "PENDING" &&
        appointment.status !== "RESCHEDULED"
    ) {
        throw new Error(
            "Only pending or rescheduled appointments can be confirmed"
        );
    }

    const updatedAppointment =
        await repo.updateAppointmentStatus(
            appointmentId,
            "CONFIRMED"
        );

    await notificationService.createNotification({
        userId: appointment.patient.userId,
        title: "Appointment Confirmed",
        message: "Doctor confirmed your appointment.",
        type: "IN_APP"
    });

    await notificationService.createNotification({
        userId: appointment.patient.userId,
        title: "Appointment Confirmation Email",
        message: "Doctor confirmed your appointment.",
        type: "EMAIL",
        email: appointment.patient.user?.email
    });

    await notificationService.createNotification({
        userId: appointment.patient.userId,
        title: "Appointment Confirmation SMS",
        message: "Doctor confirmed your appointment.",
        type: "SMS",
        phone: appointment.patient.user?.phone
    });

    return updatedAppointment;
};

// BUG 4 FIX — ownership check
const checkInAppointment = async (appointmentId, doctorUserId) => {
    const appointment = await repo.findAppointmentById(appointmentId);

    if (!appointment) {
        throw new Error("Appointment not found");
    }

    const doctor = await doctorRepo.findDoctorByUserId(doctorUserId);
    if (!doctor || appointment.doctorId !== doctor.id) {
        throw new Error("Unauthorized: not your appointment");
    }

    if (appointment.status !== "CONFIRMED") {
        throw new Error(
            "Only confirmed appointments can be checked in"
        );
    }

    return repo.updateAppointmentStatus(
        appointmentId,
        "CHECKED_IN"
    );
};

// BUG 4 FIX — ownership check
const completeAppointment = async (appointmentId, doctorUserId) => {
    const appointment = await repo.findAppointmentById(appointmentId);

    if (!appointment) {
        throw new Error("Appointment not found");
    }

    const doctor = await doctorRepo.findDoctorByUserId(doctorUserId);
    if (!doctor || appointment.doctorId !== doctor.id) {
        throw new Error("Unauthorized: not your appointment");
    }

    if (appointment.status !== "CHECKED_IN") {
        throw new Error(
            "Only checked-in appointments can be completed"
        );
    }

    return repo.updateAppointmentStatus(
        appointmentId,
        "COMPLETED"
    );
};

// BUG 4 FIX — ownership check
const markNoShow = async (appointmentId, doctorUserId) => {
    const appointment = await repo.findAppointmentById(
        appointmentId
    );

    if (!appointment) {
        throw new Error("Appointment not found");
    }

    const doctor = await doctorRepo.findDoctorByUserId(doctorUserId);
    if (!doctor || appointment.doctorId !== doctor.id) {
        throw new Error("Unauthorized: not your appointment");
    }

    if (appointment.status !== "CONFIRMED") {
        throw new Error(
            "Only confirmed appointments can be marked as no-show"
        );
    }

    return repo.updateAppointmentStatus(
        appointmentId,
        "NO_SHOW"
    );
};

const doctorRepo = require("../doctors/doctor.repository");

const getDoctorAppointments = async (userId) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    return repo.getAppointmentsByDoctor(doctor.id);
};

const getDoctorAllSlots = async (userId) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    return repo.getAllSlotsByDoctor(doctor.id);
};

const blockSlot = async (slotId, userId) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    const slot = await repo.findSlotById(slotId);

    if (!slot) {
        throw new Error("Slot not found");
    }

    if (slot.doctorId !== doctor.id) {
        throw new Error("Unauthorized");
    }

    if (slot.status !== "AVAILABLE") {
        throw new Error("Only AVAILABLE slots can be blocked");
    }

    return repo.updateSlotStatus(slotId, "BLOCKED");
};

const createDoctorSlot = async (userId, { startTime, endTime }) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end) {
        throw new Error("Start time must be before end time");
    }

    if (start < new Date()) {
        throw new Error("Cannot create slots in the past");
    }

    // Check no overlapping slot for this doctor
    const existing = await repo.getAllSlotsByDoctor(doctor.id);
    for (const s of existing) {
        if (
            s.status !== "BLOCKED" &&
            start < new Date(s.endTime) &&
            end > new Date(s.startTime)
        ) {
            throw new Error("Slot overlaps with an existing slot");
        }
    }

    return repo.createSlot({
        doctorId: doctor.id,
        startTime: start,
        endTime: end,
        status: "AVAILABLE"
    });
};

const deleteDoctorSlot = async (slotId, userId) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    const slot = await repo.findSlotById(slotId);

    if (!slot) {
        throw new Error("Slot not found");
    }

    if (slot.doctorId !== doctor.id) {
        throw new Error("Unauthorized");
    }

    if (slot.status === "BOOKED") {
        throw new Error("Cannot delete a booked slot");
    }

    if (new Date(slot.startTime) <= new Date()) {
        throw new Error("Cannot delete a past slot");
    }

    return repo.deleteSlot(slotId);
};

module.exports = {
    getAvailableSlots,
    getDoctorAllSlots,
    getDoctorAppointments,
    bookAppointment,
    getMyAppointments,
    cancelAppointment,
    rescheduleAppointment,
    confirmAppointment,
    checkInAppointment,
    completeAppointment,
    markNoShow,
    blockSlot,
    createDoctorSlot,
    deleteDoctorSlot
};