const repo = require("./vital.repository");

const createVital = async ({
    patientId,
    bloodPressure,
    pulse,
    temperature,
    weight,
    height,
    spo2
}) => {
    return repo.createVitalRecord({
        patientId,
        bloodPressure,
        pulse,
        temperature,
        weight,
        height,
        spo2
    });
};

const getPatientVitals = async (patientId) => {
    return repo.getVitalsByPatient(patientId);
};

module.exports = {
    createVital,
    getPatientVitals
};