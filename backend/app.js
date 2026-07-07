const express = require("express");
const cors = require("cors");

const authRoutes = require("./src/modules/auth/auth.routes");

const app = express();

app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "MedConnect backend running"
    });
});

// Appointment routes
const appointmentRoutes = require("./src/modules/appointments/appointment.routes");
app.use("/api/appointments", appointmentRoutes);

// Hospital routes
const hospitalRoutes = require("./src/modules/hospitals/hospital.routes");
app.use("/api/hospitals", hospitalRoutes);

// Doctor routes
const doctorRoutes = require("./src/modules/doctors/doctor.routes");
app.use("/api/doctors", doctorRoutes);

// Notification routes
const notificationRoutes =
    require("./src/modules/notifications/notification.routes");
app.use("/api/notifications", notificationRoutes);

// Leave routes
const leaveRoutes =
    require("./src/modules/leaves/leave.routes");
app.use("/api/leaves", leaveRoutes);

// Doctor Schedule
const doctorScheduleRoutes =
    require("./src/modules/doctorSchedules/doctorSchedules.routes");
app.use("/api/doctor-schedules", doctorScheduleRoutes);

// Medical Records
const medicalRecordRoutes =
    require("./src/modules/medicalRecords/medicalRecord.routes");
app.use("/api/medical-records", medicalRecordRoutes);

// Prescription
const prescriptionRoutes =
    require("./src/modules/prescriptions/prescription.routes");
app.use("/api/prescriptions", prescriptionRoutes);

// vital 
const vitalRoutes =
    require("./src/modules/vitals/vital.routes");
app.use("/api/vitals", vitalRoutes);

// patient
const patientRoutes =
    require("./src/modules/patients/patient.routes");
app.use("/api/patients", patientRoutes);

// consent routes
const consentRoutes =
    require("./src/modules/consent/consent.routes");
app.use("/api/consents", consentRoutes);

// referral routes
const referralRoutes =
    require("./src/modules/referrals/referral.routes");
app.use("/api/referrals", referralRoutes);

// labOrder routes
const labOrderRoutes =
    require("./src/modules/labOrders/labOrder.routes");
app.use(
    "/api/lab-orders",
    labOrderRoutes
);

//labReport routes
const labReportRoutes =
    require("./src/modules/labReports/labReport.routes");
app.use(
    "/api/lab-reports",
    labReportRoutes
);

// uploads
const path = require("path");
app.use(
    "/uploads",
    express.static(
        path.join(__dirname, "uploads")
    )
);

// admin routes
const adminRoutes = require("./src/modules/admin/admin.routes");
app.use("/api/admin", adminRoutes);

// superadmin routes
const superAdminRoutes = require("./src/modules/superadmin/superadmin.routes");
app.use("/api/superadmin", superAdminRoutes);

//department routes
const departmentRoutes =
    require("./src/modules/departments/department.routes");
app.use(
    "/api/departments",
    departmentRoutes
);

// Auth routes
app.use("/api/auth", authRoutes);


module.exports = app;

