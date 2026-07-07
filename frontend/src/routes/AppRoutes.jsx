import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "../pages/home/Home";
import Login from "../pages/auth/Login";
import AdminLayout from "../layouts/AdminLayout";
import Dashboard from "../pages/admin/dashboard/Dashboard";
import Departments from "../pages/admin/departments/Departments";
import Doctors from "../pages/admin/doctors/Doctors";
import Appointments from "../pages/admin/appointments/Appointments";
import Settings from "../pages/admin/settings/Settings";
import LeaveRequests from "../pages/admin/leaveRequests/LeaveRequests";
import ProtectedRoute from "../components/ProtectedRoute";

import DoctorLayout from "../layouts/DoctorLayout";
import DoctorProtectedRoute from "../components/DoctorProtectedRoute";
import DoctorDashboard from "../pages/doctor/dashboard/Dashboard";
import DoctorAppointments from "../pages/doctor/appointments/Appointments";
import DoctorSchedule from "../pages/doctor/schedule/Schedule";
import DoctorProfile from "../pages/doctor/profile/Profile";
import DoctorPatients from "../pages/doctor/patients/Patients";

import PatientLayout from "../layouts/PatientLayout";
import PatientProtectedRoute from "../components/PatientProtectedRoute";
import PatientDashboard from "../pages/patient/dashboard/Dashboard";
import PatientAppointments from "../pages/patient/appointments/Appointments";
import PatientMedicalRecords from "../pages/patient/medicalRecords/MedicalRecords";
import PatientPrescriptions from "../pages/patient/prescriptions/Prescriptions";
import PatientLabOrders from "../pages/patient/labOrders/LabOrders";
import PatientNotifications from "../pages/patient/notifications/Notifications";
import PatientProfile from "../pages/patient/profile/Profile";
import PatientConsent from "../pages/patient/consent/Consent";
import PatientReferrals from "../pages/patient/referrals/Referrals";
import PatientHospitals from "../pages/patient/hospitals/Hospitals";
import BookAppointment from "../pages/patient/bookAppointment/BookAppointment";

import DoctorReferrals from "../pages/doctor/referrals/Referrals";
import DoctorManageSlots from "../pages/doctor/schedule/ManageSlots";

import PharmacistLayout from "../layouts/PharmacistLayout";
import PharmacistProtectedRoute from "../components/PharmacistProtectedRoute";
import PharmacistDashboard from "../pages/pharmacist/dashboard/Dashboard";
import PharmacistPrescriptions from "../pages/pharmacist/prescriptions/Prescriptions";

import LabTechLayout from "../layouts/LabTechLayout";
import LabTechProtectedRoute from "../components/LabTechProtectedRoute";
import LabTechDashboard from "../pages/labtech/dashboard/Dashboard";
import LabTechOrders from "../pages/labtech/orders/LabOrders";
import LabTechUpload from "../pages/labtech/upload/UploadReport";

import SuperAdminLayout from "../layouts/SuperAdminLayout";
import SuperAdminProtectedRoute from "../components/SuperAdminProtectedRoute";
import SuperAdminDashboard from "../pages/superadmin/dashboard/Dashboard";
import SuperAdminHospitals from "../pages/superadmin/hospitals/Hospitals";
import SuperAdminAdmins from "../pages/superadmin/admins/Admins";
import OnboardingRequest from "../pages/superadmin/onboarding/OnboardingRequest";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/onboard-request" element={<OnboardingRequest />} />

                {/* Super Admin Routes */}
                <Route element={<SuperAdminProtectedRoute />}>
                    <Route path="/superadmin" element={<SuperAdminLayout />}>
                        <Route
                            path="dashboard"
                            element={<SuperAdminDashboard />}
                        />
                        <Route
                            path="hospitals"
                            element={<SuperAdminHospitals />}
                        />
                        <Route
                            path="admins"
                            element={<SuperAdminAdmins />}
                        />
                    </Route>
                </Route>


                {/* Admin Routes */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/admin" element={<AdminLayout />}>
                        <Route
                            path="dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="departments"
                            element={<Departments />}
                        />

                        <Route
                            path="doctors"
                            element={<Doctors />}
                        />

                        <Route
                            path="appointments"
                            element={<Appointments />}
                        />

                        <Route
                            path="settings"
                            element={<Settings />}
                        />

                        <Route
                            path="leave-requests"
                            element={<LeaveRequests />}
                        />

                    </Route>
                </Route>

                {/* Doctor Routes */}
                <Route element={<DoctorProtectedRoute />}>
                    <Route path="/doctor" element={<DoctorLayout />}>
                        <Route
                            path="dashboard"
                            element={<DoctorDashboard />}
                        />

                        <Route
                            path="appointments"
                            element={<DoctorAppointments />}
                        />

                        <Route
                            path="patients"
                            element={<DoctorPatients />}
                        />

                        <Route
                            path="schedule"
                            element={<DoctorSchedule />}
                        />

                        <Route
                            path="profile"
                            element={<DoctorProfile />}
                        />
                        <Route
                            path="referrals"
                            element={<DoctorReferrals />}
                        />
                        <Route
                            path="manage-slots"
                            element={<DoctorManageSlots />}
                        />
                    </Route>
                </Route>
                {/* Patient Routes */}
                <Route element={<PatientProtectedRoute />}>
                    <Route path="/patient" element={<PatientLayout />}>
                        <Route
                            path="dashboard"
                            element={<PatientDashboard />}
                        />

                        <Route
                            path="book-appointment"
                            element={<BookAppointment />}
                        />

                        <Route
                            path="appointments"
                            element={<PatientAppointments />}
                        />

                        <Route
                            path="medical-records"
                            element={<PatientMedicalRecords />}
                        />

                        <Route
                            path="prescriptions"
                            element={<PatientPrescriptions />}
                        />

                        <Route
                            path="lab-orders"
                            element={<PatientLabOrders />}
                        />

                        <Route
                            path="notifications"
                            element={<PatientNotifications />}
                        />

                        <Route
                            path="profile"
                            element={<PatientProfile />}
                        />

                        <Route
                            path="consent"
                            element={<PatientConsent />}
                        />

                        <Route
                            path="referrals"
                            element={<PatientReferrals />}
                        />

                        <Route
                            path="hospitals"
                            element={<PatientHospitals />}
                        />
                    </Route>
                </Route>

                {/* Pharmacist Routes */}
                <Route element={<PharmacistProtectedRoute />}>
                    <Route path="/pharmacist" element={<PharmacistLayout />}>
                        <Route
                            path="dashboard"
                            element={<PharmacistDashboard />}
                        />
                        <Route
                            path="prescriptions"
                            element={<PharmacistPrescriptions />}
                        />
                    </Route>
                </Route>

                {/* Lab Tech Routes */}
                <Route element={<LabTechProtectedRoute />}>
                    <Route path="/labtech" element={<LabTechLayout />}>
                        <Route
                            path="dashboard"
                            element={<LabTechDashboard />}
                        />
                        <Route
                            path="orders"
                            element={<LabTechOrders />}
                        />
                        <Route
                            path="upload"
                            element={<LabTechUpload />}
                        />
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;