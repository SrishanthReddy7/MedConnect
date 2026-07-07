const prisma = require("../../config/db");

// ─── Onboarding Requests ──────────────────────────────────────

const createOnboardingRequest = async (data) => {
    return prisma.hospitalOnboardingRequest.create({
        data
    });
};

const findOnboardingRequestById = async (id) => {
    return prisma.hospitalOnboardingRequest.findUnique({
        where: { id }
    });
};

const findOnboardingRequestByEmail = async (email) => {
    return prisma.hospitalOnboardingRequest.findUnique({
        where: { email }
    });
};

const listOnboardingRequests = async () => {
    return prisma.hospitalOnboardingRequest.findMany({
        orderBy: { createdAt: "desc" }
    });
};

const approveOnboardingRequest = async (requestId, hospitalData) => {
    return prisma.$transaction(async (tx) => {
        // Create hospital record
        const hospital = await tx.hospital.create({
            data: hospitalData
        });

        // Update request status to APPROVED
        const request = await tx.hospitalOnboardingRequest.update({
            where: { id: requestId },
            data: {
                status: "APPROVED",
                remarks: `Hospital successfully created with ID: ${hospital.id}`
            }
        });

        return { hospital, request };
    });
};

const rejectOnboardingRequest = async (requestId, remarks) => {
    return prisma.hospitalOnboardingRequest.update({
        where: { id: requestId },
        data: {
            status: "REJECTED",
            remarks
        }
    });
};

// ─── Hospital Admins Management ────────────────────────────────

const listHospitalAdmins = async () => {
    return prisma.user.findMany({
        where: { role: "HOSPITAL_ADMIN" },
        include: {
            hospital: true
        },
        orderBy: { createdAt: "desc" }
    });
};

const createHospitalAdmin = async (data) => {
    return prisma.user.create({
        data
    });
};

const updateAdminStatus = async (adminId, isActive) => {
    return prisma.user.update({
        where: { id: adminId },
        data: { isActive }
    });
};

const updateAdminPassword = async (adminId, passwordHash) => {
    return prisma.user.update({
        where: { id: adminId },
        data: { passwordHash }
    });
};

const findHospitalById = async (id) => {
    return prisma.hospital.findUnique({
        where: { id }
    });
};

const findUserByEmail = async (email) => {
    return prisma.user.findUnique({
        where: { email }
    });
};

const findUserById = async (id) => {
    return prisma.user.findUnique({
        where: { id }
    });
};


// ─── Dashboard Aggregation Helpers ─────────────────────────────

const countHospitals = async () => {
    return prisma.hospital.count();
};

const countAdmins = async () => {
    return prisma.user.count({
        where: { role: "HOSPITAL_ADMIN" }
    });
};

const countDoctors = async () => {
    return prisma.doctor.count();
};

const countPatients = async () => {
    return prisma.patient.count();
};

const countAppointments = async () => {
    return prisma.appointment.count();
};

const getRecentOnboardings = async () => {
    return prisma.hospitalOnboardingRequest.findMany({
        orderBy: { createdAt: "desc" },
        take: 5
    });
};

module.exports = {
    createOnboardingRequest,
    findOnboardingRequestById,
    findOnboardingRequestByEmail,
    listOnboardingRequests,
    approveOnboardingRequest,
    rejectOnboardingRequest,
    listHospitalAdmins,
    createHospitalAdmin,
    updateAdminStatus,
    updateAdminPassword,
    findHospitalById,
    findUserByEmail,
    findUserById,
    countHospitals,
    countAdmins,
    countDoctors,
    countPatients,
    countAppointments,
    getRecentOnboardings
};
