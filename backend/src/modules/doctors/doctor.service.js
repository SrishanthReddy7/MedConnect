const repo = require("./doctor.repository");
const bcrypt = require("bcrypt");

const getDoctors = async ({
    hospitalId,
    specialization,
    departmentId
}) => {
    if (
        hospitalId ||
        specialization ||
        departmentId
    ) {
        return repo.searchDoctors({
            hospitalId,
            specialization,
            departmentId
        });
    }

    return repo.searchDoctors({});
};

const getMyDoctors = async (user) => {
    if (!user.hospitalId) {
        throw new Error(
            "Hospital admin not linked to hospital"
        );
    }

    return repo.searchDoctors({
        hospitalId: user.hospitalId
    });
};

const getDoctorsByHospital = async (hospitalId) => {
    return repo.getDoctorsByHospital(hospitalId);
};

const getDoctor = async (doctorId) => {
    const doctor = await repo.getDoctorById(doctorId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    return doctor;
};

const updateDoctorProfile = async (
    userId,
    {
        qualification,
        experienceYears,
        bio,
        consultationFee
    }
) => {
    const doctor =
        await repo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    return repo.updateDoctorProfile(
        doctor.id,
        {
            qualification,
            experienceYears,
            bio,
            consultationFee
        }
    );
};

const updateDoctorByAdmin = async (
    doctorId,
    hospitalId,
    {
        specialization,
        consultationFee,
        qualification,
        experienceYears,
        bio
    }
) => {
    const doctor =
        await repo.getDoctorById(doctorId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    if (doctor.department.hospitalId !== hospitalId) {
        throw new Error("Forbidden: Access denied to update doctor in another hospital");
    }

    return repo.updateDoctorByAdmin(
        doctorId,
        {
            specialization,
            consultationFee,
            qualification,
            experienceYears,
            bio
        }
    );
};

const deactivateDoctor = async (doctorId, hospitalId) => {
    const doctor =
        await repo.getDoctorById(doctorId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    if (doctor.department.hospitalId !== hospitalId) {
        throw new Error("Forbidden: Access denied to deactivate doctor in another hospital");
    }

    return repo.deactivateDoctor(doctorId);
};

const createDoctor = async (hospitalId, data) => {
    const {
        fullName,
        email,
        password,
        phone,
        departmentId,
        licenseNumber,
        specialization,
        consultationFee,
        qualification,
        experienceYears,
        bio
    } = data;

    // Validate department exists
    const department = await repo.findDepartmentById(departmentId);
    if (!department) {
        throw new Error("Department not found");
    }

    // Validate department belongs to logged-in admin hospital
    if (department.hospitalId !== hospitalId) {
        throw new Error("Unauthorized department access");
    }

    // Validate unique email
    const existingUser = await repo.findUserByEmail(email);
    if (existingUser) {
        throw new Error("Email already exists");
    }

    // Validate unique license number
    const existingDoctor = await repo.findDoctorByLicense(licenseNumber);
    if (existingDoctor) {
        throw new Error("License number already exists");
    }

    // Hash password in service
    const hashedPassword = await bcrypt.hash(password, 10);

    const userData = {
        fullName,
        email,
        passwordHash: hashedPassword,
        role: "DOCTOR",
        phone: phone || null,
        hospitalId
    };

    const doctorData = {
        departmentId,
        licenseNumber,
        specialization,
        consultationFee: consultationFee ? parseFloat(consultationFee) : 0,
        qualification: qualification || null,
        experienceYears: experienceYears ? parseInt(experienceYears) : null,
        bio: bio || null
    };

    return repo.createDoctor(userData, doctorData);
};

const getMyDoctorProfile = async (userId) => {
    const doctor =
        await repo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    return repo.getDoctorById(doctor.id);
};

module.exports = {
    getDoctors,
    getMyDoctors,
    getDoctorsByHospital,
    getDoctor,
    getMyDoctorProfile,
    updateDoctorProfile,
    updateDoctorByAdmin,
    deactivateDoctor,
    createDoctor
};