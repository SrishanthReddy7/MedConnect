const repo = require("./patient.repository");

const getMyProfile = async (userId) => {
    const patient =
        await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient not found");
    }

    return patient;
};

const updateMyProfile = async (userId, data) => {
    const patient =
        await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient not found");
    }

    return repo.updatePatient(patient.id, data);
};

module.exports = {
    getMyProfile,
    updateMyProfile
};