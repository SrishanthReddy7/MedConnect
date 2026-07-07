# 🏥 MedConnect

Enterprise Full Stack Healthcare Management Platform built using React, Node.js, Express, Prisma, and PostgreSQL.

A secure multi-role healthcare ecosystem enabling hospital administration, appointment scheduling, EMR management, lab diagnostics, referrals, and consent-driven medical data access.

---

## 🌐 Project Overview

**MedConnect** is a modern, unified medical ecosystem designed to simplify complex clinical workflows and hospital management. Unlike traditional siloed hospital software, MedConnect creates a collaborative, patient-centric platform where **Six Distinct User Roles** interact safely and efficiently within a strict Role-Based Access Control (RBAC) security model.

From self-service appointment scheduling and strict consent-driven electronic medical records (EMR) sharing to digital prescription fulfillment, PDF diagnostic report deliveries, and multi-tenant hospital onboarding, MedConnect digitizes healthcare operations with speed, transparency, and enterprise-grade security.

---

## ⭐ Key Features

### 🏢 Platform & Administration
- **Multi-Tenant Hospital Onboarding:** Public workflow allowing healthcare institutions to request onboarding, followed by Super Admin review, approval, or rejection.
- **Super Admin Governance:** Global metrics dashboard tracking active hospitals, medical staff, total appointments, and platform growth. Ability to create, suspend, or reactivate Hospital Admins and reset credentials.
- **Hospital Overview & Bed Management:** Comprehensive institutional dashboards for Hospital Admins to manage departments, doctors, operational capacity, and facility metrics.

### 🩺 Clinical Workflows
- **Smart Appointment Booking:** Real-time scheduling engine connecting patients with department specialists across verified hospitals.
- **Electronic Medical Records (EMR):** Centralized repository for clinical histories, consultation notes, and treatment timelines.
- **Inter-Departmental Referrals:** Digital referral system allowing physicians to refer complex patient cases to specialized colleagues seamlessly.

### 🧪 Diagnostics & Pharmacy
- **Consent-Driven Diagnostic Reports:** Lab Technicians upload encrypted PDF lab reports directly tied to clinical orders. Doctors can only view results if explicit patient consent is active.
- **Digital Prescription Fulfillment:** Doctors generate structured prescriptions instantly routed to hospital Pharmacists for verification and dispensing.

### 🔐 Security & Compliance
- **Patient Consent Management:** Patients retain full sovereignty over their clinical data with granular options to grant or revoke medical record access to doctors at any time.
- **Comprehensive Audit Logs:** Automated tracking of sensitive actions, data modifications, and security events across the platform.

---

## 🔐 Role-Based Access Matrix

MedConnect enforces strict RBAC at both the API routing layer and user interface level.

| Role | Portal Capabilities & Workflows | Data Access & Sovereignty |
| :--- | :--- | :--- |
| **🛠️ Super Admin** | Approve/reject hospital onboarding requests, create/suspend hospital admins, reset credentials, and monitor global metrics. | Full system audit logs and platform statistics; no direct clinical EMR modification. |
| **🏥 Hospital Admin** | Oversee hospital departments, manage doctor profiles, monitor bed inventory, and track facility operations. | Institution-level administrative data; no access to patient medical records or lab reports. |
| **👨‍⚕️ Doctor** | Manage appointment schedules, create clinical prescriptions, issue lab test orders, and refer complex cases. | Can view patient EMR histories and diagnostic PDF reports **only when explicit patient consent is active**. |
| **🧑‍🤝‍🧑 Patient** | Book/cancel appointments, view medical records, download diagnostic lab reports, and review prescriptions. | Full data sovereignty: can dynamically **grant or revoke** cryptographic EMR consent to any doctor. |
| **🔬 Lab Technician** | Receive and process diagnostic lab orders, upload encrypted PDF lab report files. | Access limited to active diagnostic orders and uploaded report files. |
| **💊 Pharmacist** | Review structured doctor prescriptions and execute medication verification and fulfillment. | Access limited to patient prescription fulfillment queues. |

---

### 🔄 Request Flow

`Client Request (React)` → `Express Routes` → `Authentication & RBAC Middleware` → `Controllers` → `Service Layer (Business Logic)` → `Repository Layer (Data Access)` → `Prisma ORM` → `PostgreSQL Database`

1. **Presentation Layer (React + Vite + Tailwind):** Responsive single-page application utilizing Axios interceptors for JWT injection and React Router for protected role-specific portal navigation.
2. **Controller Layer:** Responsible for parsing HTTP request bodies, validating parameters, formatting JSON responses, and handling HTTP status codes.
3. **Service Layer:** Houses the core healthcare business logic (e.g., checking if a doctor has valid consent before returning lab report URLs, preventing double-approval of hospital onboarding).
4. **Repository Layer:** Abstracted data access methods encapsulating Prisma ORM queries and database aggregations.
5. **Database Layer:** Cloud-hosted relational database (PostgreSQL on Neon) managed via Prisma migrations.

---

## 🗺️ Architecture Diagram

```text
+-----------------------------------------------------------------------------------+
|                                PRESENTATION LAYER                                 |
|         React + Vite + Tailwind CSS Single Page Application (Vercel)              |
|                                                                                   |
|  [Super Admin UI]  [Hospital Admin UI]  [Doctor UI]  [Patient UI]  [Staff UI]     |
+-----------------------------------------------------------------------------------+
                                          |
                                          | HTTPS / REST APIs (Axios Interceptors)
                                          v
+-----------------------------------------------------------------------------------+
|                                APPLICATION LAYER                                  |
|                      Node.js + Express.js Server (Railway)                        |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  |                 Security & Routing Middleware Pipeline                      |  |
|  |     [JWT Verification] -> [RBAC Authorization] -> [Rate Limiter / CORS]     |  |
|  +-----------------------------------------------------------------------------+  |
|                                         |                                         |
|                                         v                                         |
|  +-----------------------------------------------------------------------------+  |
|  |                         Controller Layer (Modules)                          |  |
|  |    Auth | Onboarding | Appointments | Records | Labs | Pharmacy | Consent     |  |
|  +-----------------------------------------------------------------------------+  |
|                                         |                                         |
|                                         v                                         |
|  +-----------------------------------------------------------------------------+  |
|  |                   Service Layer (Core Business Logic)                       |  |
|  |   Consent Validation Engine | Appointment Scheduling | Workflow State Engine|  |
|  +-----------------------------------------------------------------------------+  |
|                                         |                                         |
|                                         v                                         |
|  +-----------------------------------------------------------------------------+  |
|  |                      Repository Layer (Data Access)                         |  |
|  |        Dedicated Query Methods | Dashboard Aggregations | Transactions      |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
                                          |
                                          | Prisma ORM Engine
                                          v
+-----------------------------------------------------------------------------------+
|                                 PERSISTENCE LAYER                                 |
|                      PostgreSQL Relational Database (Neon)                        |
|                                                                                   |
|      [Users] [Hospitals] [Appointments] [MedicalRecords] [LabReports] [Consent]   |
+-----------------------------------------------------------------------------------+
```

---

## 🗄️ Database Overview

The Prisma schema models complex relational healthcare data with strict referential integrity and foreign-key constraints:

- **`User`**: The foundational identity entity containing authentication credentials, email, password hash, status flags (`isActive`), and role assignment (`SUPER_ADMIN`, `HOSPITAL_ADMIN`, `DOCTOR`, `PATIENT`, `LAB_TECHNICIAN`, `PHARMACIST`).
- **`Hospital`**: Institutions within the ecosystem. Links to departments, hospital admins, staff members, bed inventories, and onboarding request records.
- **`Doctor` & `Patient`**: Role-specific profile extensions linked to the parent `User` table, storing medical specialization, registration numbers, blood groups, and demographic data.
- **`Appointment`**: Connects a `Patient`, a `Doctor`, and a `Hospital` with scheduled timestamps, clinical instructions, and dynamic status tracking (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`).
- **`MedicalRecord` & `Prescription`**: EMR entries and medication orders created by doctors during consultations.
- **`LabOrder` & `LabReport`**: Diagnostic orders assigned to lab technicians, linking directly to uploaded static PDF report files stored securely on the server.
- **`Referral`**: Tracks peer-to-peer physician transfers for multidisciplinary patient treatment.
- **`ConsentGrant`**: Granular cryptographic access rights granted by patients to doctors, evaluated dynamically before sensitive clinical endpoints respond.
- **`Notification` & `AuditLog`**: System-wide event tracking and immutable historical logs of user actions.

---

## 📂 Folder Structure

```text
MedConnect/
├── backend/
│   ├── app.js
│   ├── server.js
│   ├── prisma/
│   │   ├── createLabTech.js
│   │   ├── createPharmacist.js
│   │   ├── createSecondDoctor.js
│   │   ├── createSuperAdmin.js
│   │   ├── schema.prisma
│   │   ├── seed.js
│   │   ├── seedStaff.js
│   │   └── migrations/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── admin/
│   │   │   ├── appointments/
│   │   │   ├── auth/
│   │   │   ├── consent/
│   │   │   ├── departments/
│   │   │   ├── doctors/
│   │   │   ├── doctorSchedules/
│   │   │   ├── hospitals/
│   │   │   ├── labOrders/
│   │   │   ├── labReports/
│   │   │   ├── leaves/
│   │   │   ├── medicalRecords/
│   │   │   ├── notifications/
│   │   │   ├── patients/
│   │   │   ├── prescriptions/
│   │   │   ├── referrals/
│   │   │   ├── superadmin/
│   │   │   └── vitals/
│   │   └── utils/
│   └── uploads/
├── frontend/
│   ├── index.html
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── api/
│       ├── assets/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       └── routes/
└── README.md
```

---

## 💻 Local Setup Guide

Follow these steps to get the full-stack healthcare platform running locally on your machine.

### Prerequisites
- **Node.js**: v18.x or higher
- **PostgreSQL**: An active Neon Cloud DB instance or local PostgreSQL server

### Step 1: Clone the Repository
```bash
git clone https://github.com/yourusername/MedConnect.git
cd MedConnect
```

### Step 2: Initialize & Run the Backend
```bash
# Navigate to backend workspace
cd backend

# Install Node dependencies
npm install

# Generate Prisma Client ORM types
npx prisma generate

# Apply database schema migrations
npx prisma migrate deploy

# Seed the database with default test accounts & Super Admin
node prisma/createSuperAdmin.js
npm run seed

# Start the development server (runs on http://localhost:5000)
npm run dev
```

### Step 3: Initialize & Run the Frontend
Open a new terminal window:
```bash
# Navigate to frontend workspace from project root
cd frontend

# Install UI dependencies
npm install

# Start Vite development server (runs on http://localhost:5173)
npm run dev
```

---



## 🛡️ Security Features

MedConnect incorporates defense-in-depth security principles across all layers:

- **JSON Web Tokens (JWT):** Stateless authentication tokens signed with high-entropy keys, expiring automatically to prevent replay attacks.
- **Role-Based Access Control (RBAC):** Strict middleware interceptors (`roleMiddleware`) that reject unauthorized role execution before reaching controller logic.
- **Consent-Based Data Sovereignty:** Dynamic service-layer checks (`validateConsentAccess`) verifying that a doctor has active cryptographic consent before releasing EMR profiles or diagnostic report URLs.
- **SQL Injection Protection:** Complete reliance on Prisma ORM parameterized queries and prepared statements.
- **Password Cryptography:** Industrial-strength bcrypt hashing with salted rounds for all user credentials.

---

## 🔮 Future Enhancements

- 📹 **Telemedicine & Video Consultations:** Integrated WebRTC video consultation suites allowing doctors and patients to conduct virtual appointments securely.
- 🤖 **AI Clinical Diagnosis Assistance:** Integration with medical LLMs to summarize patient histories and flag potential drug interactions or critical lab values automatically.
- 📱 **Native Mobile Applications:** Cross-platform React Native mobile applications for patients to receive push notifications for appointment reminders and prescription updates.
- ⚡ **Real-Time WebSockets:** Live appointment queue updates and instant notifications for lab technicians when urgent tests are ordered.

---

## 📄 License & Footer

**MedConnect — Enterprise Full Stack Healthcare Management Platform**

Developed as part of Full Stack Developer

Copyright © 2026 MedConnect. All Rights Reserved.
