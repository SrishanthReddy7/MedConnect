import { useEffect, useState } from "react";
import {
    getMyAppointments, getMyPrescriptions,
    getMyLabOrders, getMyPatientProfile, getMyMedicalRecords
} from "../../../api/patient.api";
import SummaryCard from "../../../components/patient/SummaryCard";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";
import StatusBadge from "../../../components/patient/StatusBadge";

function Dashboard() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [appointments, setAppointments] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [labOrders, setLabOrders] = useState([]);
    const [medicalRecords, setMedicalRecords] = useState([]);
    const [patientName, setPatientName] = useState("Patient");

    useEffect(() => {
        const fetchAll = async () => {
            try {
                const [apptRes, presRes, labRes, profileRes] = await Promise.all([
                    getMyAppointments(), getMyPrescriptions(),
                    getMyLabOrders(), getMyPatientProfile()
                ]);
                const profile = profileRes.data;
                setPatientName(profile?.user?.fullName || "Patient");
                setAppointments(apptRes.data || []);
                setPrescriptions(presRes.data || []);
                setLabOrders(labRes.data || []);
                if (profile?.id) {
                    const recRes = await getMyMedicalRecords(profile.id);
                    setMedicalRecords(recRes.data || []);
                }
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    if (loading) return <LoadingSpinner message="Loading dashboard..." />;

    const now = new Date();
    const upcomingAppts = appointments.filter(a => {
        const start = a.slot?.startTime ? new Date(a.slot.startTime) : null;
        return start && start >= now && !["CANCELLED", "NO_SHOW"].includes(a.status);
    });
    const activePrescriptions = prescriptions.filter(p => ["PENDING", "PROCESSING"].includes(p.status));
    const pendingLabOrders = labOrders.filter(l => l.status === "PENDING");

    const activityItems = [
        ...appointments.slice(0, 3).map(a => ({ icon: "📅", label: "Appointment", detail: `Status: ${a.status}`, date: a.createdAt })),
        ...prescriptions.slice(0, 2).map(p => ({ icon: "💊", label: "Prescription", detail: `Status: ${p.status}`, date: p.issuedAt })),
        ...labOrders.slice(0, 2).map(l => ({ icon: "🧪", label: "Lab Order", detail: l.testName, date: l.orderedAt })),
        ...medicalRecords.slice(0, 2).map(r => ({ icon: "📋", label: "Medical Record", detail: r.diagnosis, date: r.createdAt })),
    ].filter(i => i.date).sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);

    return (
        <div>
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-black text-white">Dashboard</h1>
                <p className="text-slate-400 mt-1">
                    Welcome back, <span className="text-teal-400 font-semibold">{patientName}</span>
                </p>
            </div>

            {error && (
                <div className="mb-6 px-4 py-3 rounded-xl text-sm text-red-400 font-medium"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                    {error}
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <SummaryCard label="Upcoming Appointments" value={upcomingAppts.length} icon="📅" accent="teal" />
                <SummaryCard label="Medical Records" value={medicalRecords.length} icon="📋" accent="cyan" />
                <SummaryCard label="Active Prescriptions" value={activePrescriptions.length} icon="💊" accent="purple" />
                <SummaryCard label="Pending Lab Orders" value={pendingLabOrders.length} icon="🧪" accent="orange" />
            </div>

            {/* Recent Activity */}
            <div className="rounded-2xl p-6" style={{ background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" }}>
                <h2 className="text-lg font-bold text-white mb-5">Recent Activity</h2>
                {activityItems.length === 0 ? (
                    <p className="text-slate-500 text-sm text-center py-8">No recent activity yet.</p>
                ) : (
                    <div className="space-y-2">
                        {activityItems.map((item, i) => (
                            <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
                                <div className="w-9 h-9 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                                    style={{ background: "rgba(45,212,191,0.1)" }}>
                                    {item.icon}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-200">{item.label}</p>
                                    <p className="text-xs text-slate-500 truncate">{item.detail}</p>
                                </div>
                                <span className="text-xs text-slate-600 flex-shrink-0">
                                    {new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
