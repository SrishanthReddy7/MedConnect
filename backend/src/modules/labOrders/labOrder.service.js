const repo = require("./labOrder.repository");
const prisma = require("../../config/db");

// DOCTOR creates lab order
const createLabOrder = async (
    userId,
    {
        medicalRecordId,
        patientId,
        testName,
        instructions,
        scheduledAt
    }
) => {
    const doctor =
        await repo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    if (!medicalRecordId) {
        throw new Error("medicalRecordId required");
    }

    if (!patientId) {
        throw new Error("patientId required");
    }

    if (!testName) {
        throw new Error("testName required");
    }

    if (!scheduledAt) {
        throw new Error("scheduledAt required");
    }

    if (
        new Date(scheduledAt) <= new Date()
    ) {
        throw new Error(
            "scheduledAt must be future date"
        );
    }

    const medicalRecord =
        await prisma.medicalRecord.findUnique({
            where: {
                id: medicalRecordId
            }
        });

    if (!medicalRecord) {
        throw new Error(
            "Medical record not found"
        );
    }

    // Security check
    if (
        medicalRecord.doctorId !== doctor.id
    ) {
        throw new Error(
            "Unauthorized medical record access"
        );
    }

    if (
        medicalRecord.patientId !== patientId
    ) {
        throw new Error(
            "Patient mismatch with medical record"
        );
    }

    return repo.createLabOrder({
        medicalRecordId,
        doctorId: doctor.id,
        patientId,
        testName,
        instructions,
        scheduledAt: new Date(scheduledAt)
    });
};

// PATIENT views own lab orders
const getMyLabOrders = async (userId) => {
    const patient =
        await repo.findPatientByUserId(userId);

    if (!patient) {
        throw new Error("Patient not found");
    }

    return repo.getLabOrdersByPatient(
        patient.id
    );
};

// Cancel lab order
const cancelLabOrder = async (
    labOrderId,
    userId
) => {
    const order =
        await repo.getLabOrderById(
            labOrderId
        );

    if (!order) {
        throw new Error(
            "Lab order not found"
        );
    }

    const patient =
        await repo.findPatientByUserId(
            userId
        );

    const doctor =
        await repo.findDoctorByUserId(
            userId
        );

    let authorized = false;

    if (
        patient &&
        order.patientId === patient.id
    ) {
        authorized = true;
    }

    if (
        doctor &&
        order.doctorId === doctor.id
    ) {
        authorized = true;
    }

    if (!authorized) {
        throw new Error(
            "Unauthorized lab order access"
        );
    }

    if (
        order.status === "COMPLETED"
    ) {
        throw new Error(
            "Completed lab order cannot be cancelled"
        );
    }

    return repo.updateLabOrderStatus(
        labOrderId,
        "CANCELLED"
    );
};

// LAB_TECHNICIAN views all pending/in-progress orders
const getAllLabOrders = async () => {
    return repo.getAllLabOrders();
};

module.exports = {
    createLabOrder,
    getMyLabOrders,
    cancelLabOrder,
    getAllLabOrders
};