import { useEffect, useState } from "react";
import { getDashboardMetrics } from "../../../api/admin.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";
import SummaryCard from "../../../components/patient/SummaryCard";

/* ─── Bed row with dark progress bar ─────────────────────────── */
function BedRow({ label, icon, available, total }) {
    const pct = total > 0 ? Math.round((available / total) * 100) : 0;
    const barColor = pct > 60 ? "#34D399" : pct > 30 ? "#FCD34D" : "#F87171";
    return (
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                style={{ background: "rgba(34,211,238,0.1)" }}>
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1.5">
                    <p className="text-sm font-semibold text-slate-300">{label}</p>
                    <p className="text-sm font-bold text-white">
                        {available} <span className="text-xs text-slate-500 font-normal">/ {total} available</span>
                    </p>
                </div>
                <div className="w-full rounded-full h-1.5" style={{ background: "rgba(255,255,255,0.06)" }}>
                    <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, background: barColor }} />
                </div>
            </div>
        </div>
    );
}

function Dashboard() {
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    let adminName = "Admin";
    try { adminName = JSON.parse(localStorage.getItem("user") || "{}")?.fullName || "Admin"; }
    catch { /* noop */ }

    useEffect(() => {
        getDashboardMetrics()
            .then(r => setMetrics(r.data))
            .catch(e => setError(e.response?.data?.message || "Failed to load dashboard."))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <LoadingSpinner message="Loading dashboard..." />;

    const bed = metrics?.bedSummary || {};

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-black text-white">Admin Dashboard</h1>
                <p className="text-slate-400 mt-1">
                    Welcome back, <span className="text-indigo-400 font-semibold">{adminName}</span>. Here's your hospital overview.
                </p>
            </div>

            {error && (
                <div className="mb-6 px-4 py-3 rounded-xl text-sm text-red-400"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                    {error}
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <SummaryCard label="Total Patients" value={metrics?.totalPatients ?? "—"} icon="🧑‍🤝‍🧑" accent="teal" />
                <SummaryCard label="Total Doctors" value={metrics?.totalDoctors ?? "—"} icon="👨‍⚕️" accent="cyan" />
                <SummaryCard label="Total Appointments" value={metrics?.totalAppointments ?? "—"} icon="📅" accent="indigo" />
                <SummaryCard label="Total Referrals" value={metrics?.totalReferrals ?? "—"} icon="🔗" accent="orange" />
            </div>

            {/* Bed Availability */}
            <div className="rounded-2xl p-6 mb-6" style={{ background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" }}>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                        style={{ background: "rgba(45,212,191,0.1)" }}>🛏️</div>
                    <div>
                        <h2 className="text-base font-bold text-white">Bed Availability</h2>
                        <p className="text-xs text-slate-500">Real-time capacity overview</p>
                    </div>
                </div>
                <div className="space-y-5">
                    <BedRow label="General Ward" icon="🏥" available={bed.general?.available ?? 0} total={bed.general?.total ?? 0} />
                    <BedRow label="ICU" icon="🫀" available={bed.icu?.available ?? 0} total={bed.icu?.total ?? 0} />
                    <BedRow label="Emergency" icon="🚨" available={bed.emergency?.available ?? 0} total={bed.emergency?.total ?? 0} />
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { icon: "👨‍⚕️", label: "Active Doctors", value: metrics?.totalDoctors ?? "—", sub: "Registered in your hospital" },
                    { icon: "📊", label: "All Appointments", value: metrics?.totalAppointments ?? "—", sub: "All-time appointments" },
                    { icon: "🔗", label: "Patient Referrals", value: metrics?.totalReferrals ?? "—", sub: "Referrals issued" },
                ].map(s => (
                    <div key={s.label} className="rounded-2xl p-5" style={{ background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" }}>
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ background: "rgba(34,211,238,0.08)" }}>{s.icon}</div>
                            <p className="font-semibold text-slate-300 text-sm">{s.label}</p>
                        </div>
                        <p className="text-4xl font-black text-white">{s.value}</p>
                        <p className="text-xs text-slate-500 mt-1">{s.sub}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Dashboard;