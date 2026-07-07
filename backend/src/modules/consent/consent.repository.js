const prisma = require("../../config/db");

const createConsent = async (data) => {
    return prisma.consent.create({
        data
    });
};

const getConsentsByPatient = async (patientId) => {
    return prisma.consent.findMany({
        where: {
            patientId
        },
        include: {
            doctor: true,
            hospital: true
        },
        orderBy: {
            grantDate: "desc"
        }
    });
};

const findConsentById = async (consentId) => {
    return prisma.consent.findUnique({
        where: {
            id: consentId
        }
    });
};

const revokeConsent = async (consentId) => {
    return prisma.consent.update({
        where: {
            id: consentId
        },
        data: {
            status: "REVOKED"
        }
    });
};

const createAuditLog = async (data) => {
    return prisma.auditLog.create({
        data
    });
};

// CHANGED: fetch ALL audit logs
const getAuditLogs = async () => {
    return prisma.auditLog.findMany({
        orderBy: {
            createdAt: "desc"
        }
    });
};

const findPatientByUserId = async (userId) => {
    return prisma.patient.findUnique({
        where: {
            userId
        }
    });
};

const getAuditLogsByConsentId = async (consentId) => {
    return prisma.auditLog.findMany({
        where: {
            entityId: consentId,
            entityAffected: "CONSENT"
        },
        include: {
            actor: {
                select: {
                    id: true,
                    fullName: true,
                    role: true
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    });
};

/**
 * BUG 1 — findValidConsent
 * Returns the first active, non-expired consent for a patient that matches
 * either the specific doctor or the doctor's hospital.
 */
const findValidConsent = async (patientId, doctorId, hospitalId, now) => {
    const orConditions = [{ doctorId }];
    if (hospitalId) {
        orConditions.push({ hospitalId });
    }

    return prisma.consent.findFirst({
        where: {
            patientId,
            status: "ACTIVE",
            expiryDate: { gt: now },
            OR: orConditions
        }
    });
};

module.exports = {
    createConsent,
    getConsentsByPatient,
    findConsentById,
    revokeConsent,
    createAuditLog,
    getAuditLogs,
    getAuditLogsByConsentId,
    findPatientByUserId,
    findValidConsent
};