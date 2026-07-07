import { useEffect, useState } from "react";
import { getDoctorAppointments } from "../../../api/appointment.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";
import StatusBadge from "../../../components/patient/StatusBadge";
import SummaryCard from "../../../components/patient/SummaryCard";

function Dashboard() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await getDoctorAppointments();
                setAppointments(response.data || []);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load dashboard data");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <LoadingSpinner message="Loading dashboard..." />;

    const today = new Date().toDateString();
    const now = new Date();

    const todayCount = appointments.filter(a => a.slot?.startTime && new Date(a.slot.startTime).toDateString() === today).length;
    const pendingCount = appointments.filter(a => a.status === "PENDING").length;
    const confirmedCount = appointments.filter(a => a.status === "CONFIRMED").length;
    const completedCount = appointments.filter(a => a.status === "COMPLETED").length;

    const upcoming = [...appointments]
        .filter(a => {
            const start = a.slot?.startTime ? new Date(a.slot.startTime) : null;
            return start && start >= now && a.status !== "CANCELLED" && a.status !== "NO_SHOW";
        })
        .sort((a, b) => new Date(a.slot.startTime) - new Date(b.slot.startTime))
        .slice(0, 5);

    const doctorName = (() => {
        try { return JSON.parse(localStorage.getItem("user"))?.fullName || "Doctor"; }
        catch { return "Doctor"; }
    })();

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-black text-white">Doctor Dashboard</h1>
                <p className="text-slate-400 mt-1">
                    Welcome back, <span className="text-cyan-400 font-semibold">{doctorName}</span>
                </p>
            </div>

            {error && (
                <div className="mb-6 px-4 py-3 rounded-xl text-sm text-red-400"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                    {error}
                </div>
            )}

            {/* Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <SummaryCard label="Today's Appointments" value={todayCount} icon="📅" accent="cyan" />
                <SummaryCard label="Pending" value={pendingCount} icon="⏳" accent="orange" />
                <SummaryCard label="Confirmed" value={confirmedCount} icon="✅" accent="teal" />
                <SummaryCard label="Completed" value={completedCount} icon="🏁" accent="emerald" />
            </div>

            {/* Upcoming Appointments Table */}
            <div className="rounded-2xl p-6" style={{ background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" }}>
                <h2 className="text-lg font-bold text-white mb-5">Upcoming Appointments</h2>

                {upcoming.length === 0 ? (
                    <div className="text-center py-10 text-slate-500">
                        <div className="text-4xl mb-2">📭</div>
                        <p>No upcoming appointments</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                                    {["Patient", "Date", "Time", "Status"].map(h => (
                                        <th key={h} className="text-left text-slate-500 font-semibold pb-3 pr-4 text-xs uppercase tracking-wide">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {upcoming.map((apt) => (
                                    <tr key={apt.id} className="hover:bg-white/5 transition-colors"
                                        style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                                        <td className="py-3 pr-4 font-medium text-slate-200">
                                            {apt.patient?.user?.fullName || "—"}
                                        </td>
                                        <td className="py-3 pr-4 text-slate-400">
                                            {apt.slot?.startTime ? new Date(apt.slot.startTime).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                                        </td>
                                        <td className="py-3 pr-4 text-slate-400">
                                            {apt.slot?.startTime ? new Date(apt.slot.startTime).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—"}
                                        </td>
                                        <td className="py-3"><StatusBadge status={apt.status} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
