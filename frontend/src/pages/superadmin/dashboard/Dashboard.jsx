import { useEffect, useState } from "react";
import { getDashboard } from "../../../api/superadmin.api";
import SummaryCard from "../../../components/patient/SummaryCard";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";
import StatusBadge from "../../../components/patient/StatusBadge";

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };

function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        getDashboard()
            .then(res => {
                if (res.success) {
                    setData(res.data);
                } else {
                    setError("Failed to fetch dashboard data");
                }
            })
            .catch(err => {
                setError(err.response?.data?.message || "Error loading dashboard metrics");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    if (loading) return <LoadingSpinner message="Loading dashboard metrics..." />;

    if (error) {
        return (
            <div className="rounded-2xl p-6 text-center text-red-400 animate-fade-in" style={cardStyle}>
                <p className="font-semibold text-lg">⚠️ Error Loading Dashboard</p>
                <p className="text-sm mt-1 text-slate-400">{error}</p>
            </div>
        );
    }

    const { metrics, recentActivity } = data || { metrics: {}, recentActivity: [] };

    return (
        <div className="animate-fade-in">
            {/* Page Title */}
            <div className="mb-8">
                <h1 className="text-3xl font-black text-white">Global Platform Metrics</h1>
                <p className="text-slate-400 mt-1">
                    Platform-wide overview of onboarded hospitals, admins, and active staff
                </p>
            </div>

            {/* Summary metrics cards grid (Only purple/indigo for violet theme) */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                <SummaryCard label="Total Hospitals" value={metrics.totalHospitals || 0} icon="🏥" accent="purple" />
                <SummaryCard label="Hospital Admins" value={metrics.totalAdmins || 0} icon="👥" accent="indigo" />
                <SummaryCard label="Total Doctors" value={metrics.totalDoctors || 0} icon="👨‍⚕️" accent="purple" />
                <SummaryCard label="Total Patients" value={metrics.totalPatients || 0} icon="👤" accent="indigo" />
                <SummaryCard label="Appointments" value={metrics.totalAppointments || 0} icon="📅" accent="purple" />
            </div>

            {/* Recent hospital registrations */}
            <div className="rounded-2xl p-6" style={cardStyle}>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-violet-500/10 text-[#C4B5FD] border border-violet-500/20">
                        📋
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white">Recent Onboarding Submissions</h2>
                        <p className="text-xs text-slate-500">Latest applications requesting platform access</p>
                    </div>
                </div>

                {recentActivity.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-sm">
                        No recent hospital onboarding requests found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                                    {["Hospital Name", "Email / Phone", "Location", "Submitted Date", "Status"].map(h => (
                                        <th key={h} className="text-left text-slate-500 font-semibold pb-3 pr-4 text-xs uppercase tracking-wide">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {recentActivity.map(req => {
                                    const dateStr = new Date(req.createdAt).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric"
                                    });
                                    return (
                                        <tr key={req.id} className="hover:bg-white/5 transition-colors"
                                            style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                                            <td className="py-3.5 pr-4 font-bold text-slate-200">{req.name}</td>
                                            <td className="py-3.5 pr-4 text-slate-400">
                                                <p className="text-sm font-medium">{req.email}</p>
                                                <p className="text-xs text-slate-500">{req.phone}</p>
                                            </td>
                                            <td className="py-3.5 pr-4 text-slate-300">
                                                {req.city}, {req.state}
                                            </td>
                                            <td className="py-3.5 pr-4 text-slate-400">{dateStr}</td>
                                            <td className="py-3.5"><StatusBadge status={req.status} /></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
