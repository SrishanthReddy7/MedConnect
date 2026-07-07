const repo = require("./consent.repository");
const doctorRepo = require("../doctors/doctor.repository");

/**
 * BUG 1 FIX — Consent Enforcement
 *
 * Validates that the requesting doctor has an active, unexpired consent
 * for the patient. A consent is valid when:
 *   - status === ACTIVE
 *   - expiryDate > now()
 *   - consent.doctorId === doctor.id  OR  consent.hospitalId === doctor.user.hospitalId
 *
 * @param {string} patientId  - Patient's patient-table ID
 * @param {string} doctorUserId - Doctor's user-table ID (from JWT)
 * @throws Error "Consent required to access patient data" if no valid consent
 */
const validateConsentAccess = async (patientId, doctorUserId) => {
    const doctor = await doctorRepo.findDoctorByUserId(doctorUserId);
    if (!doctor) {
        throw new Error("Doctor not found");
    }

    const now = new Date();

    const validConsent = await repo.findValidConsent(
        patientId,
        doctor.id,
        doctor.user?.hospitalId || null,
        now
    );

    if (!validConsent) {
        throw new Error("Consent required to access patient data");
    }

    return validConsent;
};


const createConsent = async (userId, data) => {
    const {
        doctorId,
        hospitalId,
        expiryDate
    } = data;

    const patient =
        await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient not found");
    }

    if (
        (!doctorId && !hospitalId) ||
        (doctorId && hospitalId)
    ) {
        throw new Error(
            "Provide either doctorId or hospitalId"
        );
    }

    if (new Date(expiryDate) <= new Date()) {
        throw new Error(
            "expiryDate must be in future"
        );
    }

    const consent = await repo.createConsent({
        patientId: patient.id,
        doctorId: doctorId || null,
        hospitalId: hospitalId || null,
        expiryDate: new Date(expiryDate)
    });

    await repo.createAuditLog({
        actorId: userId,
        action: "CONSENT_GRANT",
        entityAffected: "CONSENT",
        entityId: consent.id
    });

    return consent;
};

const getMyConsents = async (userId) => {
    const patient =
        await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient not found");
    }

    return repo.getConsentsByPatient(patient.id);
};

const revokeConsent = async (userId, consentId) => {
    const patient =
        await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient not found");
    }

    const consent =
        await repo.findConsentById(consentId);

    if (!consent) {
        throw new Error("Consent not found");
    }

    if (consent.patientId !== patient.id) {
        throw new Error(
            "Unauthorized consent access"
        );
    }

    const revoked =
        await repo.revokeConsent(consentId);

    await repo.createAuditLog({
        actorId: userId,
        action: "CONSENT_REVOKE",
        entityAffected: "CONSENT",
        entityId: consentId
    });

    return revoked;
};

// CHANGED: no filter
const getAuditLogs = async () => {
    return repo.getAuditLogs();
};

// Filtered audit log for a specific consent (patient must own it)
const getConsentAuditLogs = async (userId, consentId) => {
    const patient =
        await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient not found");
    }

    const consent =
        await repo.findConsentById(consentId);

    if (!consent) {
        throw new Error("Consent not found");
    }

    if (consent.patientId !== patient.id) {
        throw new Error(
            "Unauthorized consent access"
        );
    }

    return repo.getAuditLogsByConsentId(consentId);
};

module.exports = {
    validateConsentAccess,
    createConsent,
    getMyConsents,
    revokeConsent,
    getAuditLogs,
    getConsentAuditLogs
};