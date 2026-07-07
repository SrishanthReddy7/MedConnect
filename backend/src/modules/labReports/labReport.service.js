const repo = require("./labReport.repository");
const prisma = require("../../config/db");
const { validateConsentAccess } = require("../consent/consent.service");
const doctorRepo = require("../doctors/doctor.repository");

// LAB_TECHNICIAN uploads report
const uploadLabReport = async (
    userId,
    file,
    {
        labOrderId,
        resultSummary,
        criticalFlag
    }
) => {
    if (!file) {
        throw new Error("PDF report file required");
    }

    if (!labOrderId) {
        throw new Error("labOrderId required");
    }

    const order =
        await repo.getLabOrderById(
            labOrderId
        );

    if (!order) {
        throw new Error(
            "Lab order not found"
        );
    }

    if (order.status === "CANCELLED") {
        throw new Error(
            "Cannot upload report for cancelled order"
        );
    }

    if (order.labReport) {
        throw new Error(
            "Report already uploaded"
        );
    }

    // Move status to IN_PROGRESS before report creation
    await repo.updateLabOrderStatus(
        labOrderId,
        "IN_PROGRESS"
    );

    const report =
        await repo.createLabReport({
            labOrderId,
            uploadedBy: userId,
            reportFileUrl: `/uploads/lab-reports/${file.filename}`,
            resultSummary,
            criticalFlag:
                criticalFlag === true ||
                criticalFlag === "true"
        });

    // Mark lab order completed
    await repo.updateLabOrderStatus(
        labOrderId,
        "COMPLETED"
    );

    // Critical alert notification
    if (
        criticalFlag === true ||
        criticalFlag === "true"
    ) {
        await prisma.notification.create({
            data: {
                userId: order.patient.userId,
                title: "Critical Lab Result Alert",
                message: `Critical result detected for ${order.testName}`,
                type: "IN_APP"
            }
        });
    }

    return report;
};

// PATIENT views own reports
const getMyReports = async (userId) => {
    const patient =
        await repo.findPatientByUserId(
            userId
        );

    if (!patient) {
        throw new Error("Patient not found");
    }

    return repo.getReportsByPatient(
        patient.id
    );
};

/**
 * BUG 5 FIX — Role-based access control for lab report
 *
 * Allowed:
 *   PATIENT      → only own report
 *   LAB_TECH     → any report (they uploaded it)
 *   HOSPITAL_ADMIN → reports from their hospital (via doctor's hospitalId)
 *   DOCTOR       → must have valid consent for the patient
 */
const getLabReport = async (reportId, user) => {
    const report =
        await repo.getLabReportById(reportId);

    if (!report) {
        throw new Error("Lab report not found");
    }

    const patientId = report.labOrder?.patientId;
    const patientUserId = report.labOrder?.patient?.user?.id;

    switch (user.role) {
        case "PATIENT": {
            // Patient can only view their own report
            if (patientUserId !== user.id) {
                throw new Error("Unauthorized: not your report");
            }
            break;
        }

        case "DOCTOR": {
            // Doctor must have valid consent for this patient
            await validateConsentAccess(patientId, user.id);
            break;
        }

        case "LAB_TECHNICIAN": {
            // Lab tech has full access — no restriction
            break;
        }

        case "HOSPITAL_ADMIN": {
            // Admin access: doctor ordering the test must be in same hospital
            const orderingDoctorHospitalId =
                report.labOrder?.doctor?.user?.hospitalId;
            if (
                !orderingDoctorHospitalId ||
                orderingDoctorHospitalId !== user.hospitalId
            ) {
                throw new Error("Unauthorized: report outside your hospital");
            }
            break;
        }

        default:
            throw new Error("Unauthorized");
    }

    return report;
};

const getPatientReports = async (patientId, doctorUserId) => {
    if (!patientId) {
        throw new Error("patientId required");
    }

    // Verify doctor has active consent
    await validateConsentAccess(patientId, doctorUserId);

    return repo.getReportsByPatient(patientId);
};

module.exports = {
    uploadLabReport,
    getMyReports,
    getLabReport,
    getPatientReports
};