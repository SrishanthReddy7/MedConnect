const repo = require("./prescription.repository");
const prisma = require("../../config/db");

// Doctor creates prescription
const createPrescription = async (
    userId,
    {
        medicalRecordId,
        patientId,
        notes,
        items
    }
) => {
    const doctor =
        await repo.findDoctorByUserId(userId);

    if (!doctor) {
        throw new Error("Doctor not found");
    }

    if (!items || items.length === 0) {
        throw new Error(
            "At least one prescription item required"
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

    const prescription =
        await repo.createPrescription({
            medicalRecordId,
            doctorId: doctor.id,
            patientId,
            notes
        });

    const formattedItems =
        items.map((item) => ({
            prescriptionId:
                prescription.id,
            medicineName:
                item.medicineName,
            dosage: item.dosage,
            frequency:
                item.frequency,
            duration:
                item.duration,
            quantity:
                item.quantity,
            instructions:
                item.instructions
        }));

    await repo.createPrescriptionItems(
        formattedItems
    );

    return repo.getPrescriptionById(
        prescription.id
    );
};

// Get single prescription
const getPrescription = async (
    prescriptionId
) => {
    const prescription =
        await repo.getPrescriptionById(
            prescriptionId
        );

    if (!prescription) {
        throw new Error(
            "Prescription not found"
        );
    }

    return prescription;
};

// Patient views own prescriptions
const getPatientPrescriptions = async (
    userId
) => {
    const patient =
        await repo.findPatientByUserId(
            userId
        );

    if (!patient) {
        throw new Error(
            "Patient not found"
        );
    }

    return repo.getPrescriptionsByPatient(
        patient.id
    );
};

// Pharmacy dashboard
const getPharmacyDashboard =
    async () => {
        return repo.getAllPrescriptions();
    };

// Pharmacist updates fulfillment status
const updatePrescriptionStatus =
    async (
        prescriptionId,
        status
    ) => {
        const allowedStatuses = [
            "PROCESSING",
            "FULFILLED",
            "CANCELLED"
        ];

        if (
            !allowedStatuses.includes(
                status
            )
        ) {
            throw new Error(
                "Invalid prescription status"
            );
        }

        const prescription =
            await repo.getPrescriptionById(
                prescriptionId
            );

        if (!prescription) {
            throw new Error(
                "Prescription not found"
            );
        }

        return repo.updatePrescriptionStatus(
            prescriptionId,
            status
        );
    };

module.exports = {
    createPrescription,
    getPrescription,
    getPatientPrescriptions,
    getPharmacyDashboard,
    updatePrescriptionStatus
};