const repo = require("./superadmin.repository");
const bcrypt = require("bcrypt");

// ─── Onboarding Requests ──────────────────────────────────────

const submitOnboardingRequest = async (data) => {
    const { name, email, phone, address, city, state, country, pincode, registrationProof } = data;

    if (!name || !email || !phone || !address || !city || !state || !country || !pincode) {
        throw new Error("Missing required onboarding request fields");
    }

    const existingRequest = await repo.findOnboardingRequestByEmail(email);
    if (existingRequest) {
        throw new Error("An onboarding request with this email already exists");
    }

    const requestData = {
        name,
        email,
        phone,
        address,
        city,
        state,
        country,
        pincode,
        registrationProof: registrationProof || null,
        status: "PENDING"
    };

    return repo.createOnboardingRequest(requestData);
};

const listOnboardingRequests = async () => {
    return repo.listOnboardingRequests();
};

const approveOnboarding = async (requestId) => {
    const request = await repo.findOnboardingRequestById(requestId);
    if (!request) {
        throw new Error("Onboarding request not found");
    }

    if (request.status !== "PENDING") {
        throw new Error(`Cannot approve a request with status ${request.status}`);
    }

    const hospitalData = {
        name: request.name,
        email: request.email,
        phone: request.phone,
        address: request.address,
        city: request.city,
        state: request.state,
        country: request.country,
        pincode: request.pincode
    };

    return repo.approveOnboardingRequest(requestId, hospitalData);
};

const rejectOnboarding = async (requestId, remarks) => {
    const request = await repo.findOnboardingRequestById(requestId);
    if (!request) {
        throw new Error("Onboarding request not found");
    }

    if (request.status !== "PENDING") {
        throw new Error(`Cannot reject a request with status ${request.status}`);
    }

    if (!remarks) {
        throw new Error("Rejection remarks are required");
    }

    return repo.rejectOnboardingRequest(requestId, remarks);
};

// ─── Hospital Admins Management ────────────────────────────────

const listAdmins = async () => {
    const admins = await repo.listHospitalAdmins();
    return admins.map(admin => {
        const { passwordHash, ...safeAdmin } = admin;
        return safeAdmin;
    });
};

const createAdmin = async (data) => {
    const { fullName, email, password, hospitalId, phone } = data;

    if (!fullName || !email || !password || !hospitalId) {
        throw new Error("Missing required admin registration fields");
    }

    // Verify hospital exists
    const hospital = await repo.findHospitalById(hospitalId);
    if (!hospital) {
        throw new Error("Target hospital does not exist");
    }

    // Verify email unique
    const existingUser = await repo.findUserByEmail(email);
    if (existingUser) {
        throw new Error("Email already registered in system");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const adminData = {
        fullName,
        email,
        passwordHash: hashedPassword,
        role: "HOSPITAL_ADMIN",
        hospitalId,
        phone: phone || null,
        isActive: true
    };

    const admin = await repo.createHospitalAdmin(adminData);
    const { passwordHash, ...safeAdmin } = admin;
    return safeAdmin;
};

const toggleAdminStatus = async (adminId, isActive) => {
    const admin = await repo.findUserById(adminId);
    if (!admin) {
        throw new Error("Admin user not found");
    }

    if (admin.role !== "HOSPITAL_ADMIN") {
        throw new Error("Target user is not a hospital admin");
    }

    const updated = await repo.updateAdminStatus(adminId, isActive);
    const { passwordHash, ...safeAdmin } = updated;
    return safeAdmin;
};

const resetAdminPassword = async (adminId, newPassword) => {
    if (!newPassword || newPassword.length < 6) {
        throw new Error("New password must be at least 6 characters long");
    }

    const admin = await repo.findUserById(adminId);
    if (!admin) {
        throw new Error("Admin user not found");
    }

    if (admin.role !== "HOSPITAL_ADMIN") {
        throw new Error("Target user is not a hospital admin");
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await repo.updateAdminPassword(adminId, passwordHash);

    return { message: "Admin password successfully updated" };
};

// ─── Dashboard Aggregations ────────────────────────────────────

const getDashboard = async () => {
    const [
        totalHospitals,
        totalAdmins,
        totalDoctors,
        totalPatients,
        totalAppointments,
        recentActivity
    ] = await Promise.all([
        repo.countHospitals(),
        repo.countAdmins(),
        repo.countDoctors(),
        repo.countPatients(),
        repo.countAppointments(),
        repo.getRecentOnboardings()
    ]);

    return {
        metrics: {
            totalHospitals,
            totalAdmins,
            totalDoctors,
            totalPatients,
            totalAppointments
        },
        recentActivity
    };
};

module.exports = {
    submitOnboardingRequest,
    listOnboardingRequests,
    approveOnboarding,
    rejectOnboarding,
    listAdmins,
    createAdmin,
    toggleAdminStatus,
    resetAdminPassword,
    getDashboard
};
