const repo = require("./medicalRecord.repository");
const doctorRepo = require("../doctors/doctor.repository");
const notificationService = require("../notifications/notification.service");
const prisma = require("../../config/db");
// BUG 1 — import consent enforcer
const { validateConsentAccess } = require("../consent/consent.service");

const createMedicalRecord = async (
    userId,
    {
        appointmentId,
        patientId,
        visitSummary,
        diagnosis,
        treatmentPlan,
        followUpNotes
    }
) => {
    const doctor =
        await doctorRepo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    const existingRecord =
        await prisma.medicalRecord.findUnique({
            where: {
                appointmentId
            }
        });

    if (existingRecord) {
        throw new Error(
            "Medical record already exists for this appointment"
        );
    }

    const appointment =
        await prisma.appointment.findUnique({
            where: {
                id: appointmentId
            }
        });

    if (!appointment) {
        throw new Error("Appointment not found");
    }

    if (appointment.doctorId !== doctor.id) {
        throw new Error(
            "You cannot create record for another doctor's appointment"
        );
    }

    const patient = await prisma.patient.findUnique({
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

    const record = await repo.createMedicalRecord({
        appointmentId,
        patientId,
        doctorId: doctor.id,
        visitSummary,
        diagnosis,
        treatmentPlan,
        followUpNotes
    });

    // IN_APP notification
    await notificationService.createNotification({
        userId: patient.userId,
        title: "Medical Record Updated",
        message: "Your medical record has been updated.",
        type: "IN_APP"
    });

    // EMAIL notification
    await notificationService.createNotification({
        userId: patient.userId,
        title: "Medical Record Email Update",
        message: "Doctor updated your medical record.",
        type: "EMAIL",
        email: patient.user.email
    });

    // SMS notification
    await notificationService.createNotification({
        userId: patient.userId,
        title: "Medical Record SMS Update",
        message: "Your medical record was updated.",
        type: "SMS",
        phone: patient.user.phone
    });

    return record;
};

/**
 * BUG 1 FIX — consent enforced before record access
 * If userId is a doctor, validate consent before returning data.
 * Patients and admins access their own/hospital records without consent check here.
 */
const getMedicalRecord = async (recordId, userId = null, userRole = null) => {
    const record =
        await repo.getMedicalRecordById(recordId);

    if (!record) {
        throw new Error("Medical record not found");
    }

    // Doctors must have valid consent to view any record
    if (userRole === "DOCTOR" && userId) {
        await validateConsentAccess(record.patientId, userId);
    }

    if (userId) {
        await prisma.auditLog.create({
            data: {
                actorId: userId,
                action: "CONSENT_ACCESS",
                entityAffected: "MEDICAL_RECORD",
                entityId: recordId
            }
        });
    }

    return record;
};

/**
 * BUG 1 FIX — consent enforced before patient records list access
 */
const getPatientRecords = async (
    patientId,
    userId = null,
    userRole = null
) => {
    // Doctors must have valid consent
    if (userRole === "DOCTOR" && userId) {
        await validateConsentAccess(patientId, userId);
    }

    let doctor = null;

    if (userId && userRole === "DOCTOR") {
        doctor =
            await doctorRepo.findDoctorByUserId(
                userId
            );
    }

    const records = doctor
        ? await repo.getRecordsByPatientAndDoctor(
            patientId,
            doctor.id
        )
        : await repo.getRecordsByPatient(
            patientId
        );

    if (userId) {
        await prisma.auditLog.create({
            data: {
                actorId: userId,
                action: "CONSENT_ACCESS",
                entityAffected:
                    "PATIENT_RECORDS",
                entityId: patientId
            }
        });
    }

    return records;
};

module.exports = {
    createMedicalRecord,
    getMedicalRecord,
    getPatientRecords
};