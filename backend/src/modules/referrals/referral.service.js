const repo = require("./referral.repository");
const doctorRepo = require("../doctors/doctor.repository");
const notificationService = require("../notifications/notification.service");
const prisma = require("../../config/db");

const createReferral = async (
    userId,
    {
        patientId,
        receivingDoctorId,
        reason,
        notes
    }
) => {
    const referringDoctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!referringDoctor) {
        throw new Error("Doctor not found");
    }

    const patient =
        await prisma.patient.findUnique({
            where: {
                id: patientId
            },
            include: {
                user: true
            }
        });

    if (!patient) {
        throw new Error("Patient not found");
    }

    const receivingDoctor =
        await prisma.doctor.findUnique({
            where: {
                id: receivingDoctorId
            },
            include: {
                user: true
            }
        });

    if (!receivingDoctor) {
        throw new Error("Receiving doctor not found");
    }

    if (
        referringDoctor.id ===
        receivingDoctorId
    ) {
        throw new Error(
            "Cannot refer patient to same doctor"
        );
    }

    const referral = await repo.createReferral({
        referringDoctorId:
            referringDoctor.id,
        receivingDoctorId,
        patientId,
        reason,
        notes
    });

    // IN_APP
    await notificationService.createNotification({
        userId: receivingDoctor.userId,
        title: "New Referral Received",
        message: "A patient referral has been assigned to you.",
        type: "IN_APP"
    });

    // EMAIL
    await notificationService.createNotification({
        userId: receivingDoctor.userId,
        title: "New Referral Email Alert",
        message: "You received a new patient referral.",
        type: "EMAIL",
        email: receivingDoctor.user?.email
    });

    // SMS
    await notificationService.createNotification({
        userId: receivingDoctor.userId,
        title: "New Referral SMS Alert",
        message: "New referral assigned to you.",
        type: "SMS",
        phone: receivingDoctor.user?.phone
    });

    return referral;
};

const acceptReferral = async (
    userId,
    referralId
) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    const referral =
        await repo.getReferralById(referralId);

    if (!referral) {
        throw new Error("Referral not found");
    }

    if (
        referral.receivingDoctorId !== doctor.id
    ) {
        throw new Error(
            "Unauthorized referral access"
        );
    }

    if (referral.status !== "SENT") {
        throw new Error(
            "Only SENT referrals can be accepted"
        );
    }

    const updated = await repo.updateReferralStatus(
        referralId,
        "ACCEPTED"
    );

    // IN_APP
    await notificationService.createNotification({
        userId: referral.patient.userId,
        title: "Referral Accepted",
        message: "Your referral has been accepted by the specialist.",
        type: "IN_APP"
    });

    // EMAIL
    await notificationService.createNotification({
        userId: referral.patient.userId,
        title: "Referral Accepted Email",
        message: "Your referral has been accepted.",
        type: "EMAIL",
        email: referral.patient.user?.email
    });

    // SMS
    await notificationService.createNotification({
        userId: referral.patient.userId,
        title: "Referral Accepted SMS",
        message: "Referral accepted by specialist.",
        type: "SMS",
        phone: referral.patient.user?.phone
    });

    return updated;
};

const bookReferral = async (
    userId,
    referralId,
    appointmentId
) => {
    const patient =
        await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient not found");
    }

    const referral =
        await repo.getReferralById(referralId);

    if (!referral) {
        throw new Error("Referral not found");
    }

    if (
        referral.patientId !== patient.id
    ) {
        throw new Error(
            "Unauthorized booking"
        );
    }

    if (
        referral.status !== "ACCEPTED"
    ) {
        throw new Error(
            "Referral must be ACCEPTED before booking"
        );
    }

    const appointment =
        await prisma.appointment.findUnique({
            where: {
                id: appointmentId
            }
        });

    if (!appointment) {
        throw new Error(
            "Appointment not found"
        );
    }

    if (
        appointment.doctorId !==
        referral.receivingDoctorId
    ) {
        throw new Error(
            "Appointment doctor mismatch"
        );
    }

    const updated = await repo.attachAppointment(
        referralId,
        appointmentId
    );

    // IN_APP
    await notificationService.createNotification({
        userId,
        title: "Referral Appointment Booked",
        message: "Referral appointment booked successfully.",
        type: "IN_APP"
    });

    // EMAIL
    await notificationService.createNotification({
        userId,
        title: "Referral Booking Email",
        message: "Your referral appointment has been booked.",
        type: "EMAIL",
        email: referral.patient.user?.email
    });

    // SMS
    await notificationService.createNotification({
        userId,
        title: "Referral Booking SMS",
        message: "Referral appointment booked.",
        type: "SMS",
        phone: referral.patient.user?.phone
    });

    return updated;
};

const completeReferral = async (
    userId,
    referralId
) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    const referral =
        await repo.getReferralById(referralId);

    if (!referral) {
        throw new Error("Referral not found");
    }

    if (
        referral.receivingDoctorId !== doctor.id
    ) {
        throw new Error(
            "Unauthorized referral access"
        );
    }

    if (referral.status !== "BOOKED") {
        throw new Error(
            "Referral must be BOOKED before completion"
        );
    }

    const updated = await repo.updateReferralStatus(
        referralId,
        "COMPLETED"
    );

    // IN_APP
    await notificationService.createNotification({
        userId: referral.patient.userId,
        title: "Referral Completed",
        message: "Your referral process has been completed.",
        type: "IN_APP"
    });

    // EMAIL
    await notificationService.createNotification({
        userId: referral.patient.userId,
        title: "Referral Completion Email",
        message: "Your referral process is completed.",
        type: "EMAIL",
        email: referral.patient.user?.email
    });

    // SMS
    await notificationService.createNotification({
        userId: referral.patient.userId,
        title: "Referral Completion SMS",
        message: "Referral process completed.",
        type: "SMS",
        phone: referral.patient.user?.phone
    });

    return updated;
};

const getPatientReferrals = async (
    userId
) => {
    const patient =
        await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient not found");
    }

    return repo.getReferralsByPatient(
        patient.id
    );
};

const rejectReferral = async (
    userId,
    referralId
) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    const referral =
        await repo.getReferralById(referralId);

    if (!referral) {
        throw new Error("Referral not found");
    }

    if (referral.receivingDoctorId !== doctor.id) {
        throw new Error(
            "Unauthorized referral access"
        );
    }

    if (referral.status !== "SENT") {
        throw new Error(
            "Only SENT referrals can be rejected"
        );
    }

    const updated = await repo.updateReferralStatus(
        referralId,
        "REJECTED"
    );

    await notificationService.createNotification({
        userId: referral.referringDoctor.userId,
        title: "Referral Rejected",
        message: `Your referral for patient has been rejected by Dr. ${doctor.user?.fullName || ""}`,
        type: "IN_APP"
    });

    return updated;
};

const getDoctorReferrals = async (userId) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    return repo.getReferralsByDoctor(doctor.id);
};

module.exports = {
    createReferral,
    acceptReferral,
    bookReferral,
    completeReferral,
    rejectReferral,
    getDoctorReferrals,
    getPatientReferrals
};