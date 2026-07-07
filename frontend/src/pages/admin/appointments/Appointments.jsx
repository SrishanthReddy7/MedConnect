import { useEffect, useState } from "react";
import { getHospitalAppointments, updateAppointmentStatus } from "../../../api/appointment.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";
import StatusBadge from "../../../components/patient/StatusBadge";

const ALL_STATUSES = ["PENDING", "CONFIRMED", "CHECKED_IN", "COMPLETED", "CANCELLED", "NO_SHOW"];
const FILTERS = ["ALL", ...ALL_STATUSES];

const STATUS_ICONS = { PENDING: "⏳", CONFIRMED: "✅", CHECKED_IN: "📋", COMPLETED: "🎉", CANCELLED: "❌", NO_SHOW: "👻", RESCHEDULED: "🔄" };
const STATUS_CHIP = {
    PENDING: { bg: "rgba(234,179,8,0.12)", border: "rgba(234,179,8,0.3)", text: "#FCD34D" },
    CONFIRMED: { bg: "rgba(34,211,238,0.12)", border: "rgba(34,211,238,0.25)", text: "#22D3EE" },
    CHECKED_IN: { bg: "rgba(168,85,247,0.12)", border: "rgba(168,85,247,0.3)", text: "#C084FC" },
    COMPLETED: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399" },
    CANCELLED: { bg: "rgba(100,116,139,0.15)", border: "rgba(100,116,139,0.3)", text: "#94A3B8" },
    NO_SHOW: { bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.3)", text: "#F87171" },
};

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };

const fmtDate = iso => iso ? new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "—";
const fmtTime = iso => iso ? new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : "—";

function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [updatingId, setUpdatingId] = useState(null);

    const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 4000); };

    const fetchAppointments = async () => {
        try { const r = await getHospitalAppointments(); setAppointments(r.data || []); }
        catch (err) { showAlert("error", err.response?.data?.message || "Failed to load appointments."); }
        finally { setLoading(false); }
    };
    useEffect(() => { fetchAppointments(); }, []);

    const handleStatusChange = async (id, status) => {
        setUpdatingId(id);
        try {
            await updateAppointmentStatus(id, status);
            setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
            showAlert("success", `Status updated to ${status}.`);
        } catch (err) { showAlert("error", err.response?.data?.message || "Status update failed."); }
        finally { setUpdatingId(null); }
    };

    if (loading) return <LoadingSpinner message="Loading appointments..." />;
    const filtered = activeFilter === "ALL" ? appointments : appointments.filter(a => a.status === activeFilter);

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">Appointments</h1>
                <p className="text-slate-400 mt-1">View and manage all hospital appointments</p>
            </div>

            {alert && (
                <div className="flex items-center justify-between rounded-xl px-4 py-3 mb-4 text-sm font-medium"
                    style={alert.type === "success"
                        ? { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34D399" }
                        : { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171" }}>
                    <span>{alert.message}</span>
                    <button onClick={() => setAlert(null)} className="ml-4 text-lg leading-none opacity-60 hover:opacity-100">×</button>
                </div>
            )}

            {/* Summary Chips */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-6">
                {ALL_STATUSES.map(s => {
                    const sc = STATUS_CHIP[s] || STATUS_CHIP.CANCELLED;
                    return (
                        <div key={s} className="rounded-xl p-3 text-center" style={{ background: sc.bg, border: `1px solid ${sc.border}` }}>
                            <p className="text-xs font-medium mb-0.5" style={{ color: sc.text }}>{s.replace("_", " ")}</p>
                            <p className="text-2xl font-bold text-white">{appointments.filter(a => a.status === s).length}</p>
                        </div>
                    );
                })}
            </div>

            {/* Filter tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
                {FILTERS.map(tab => {
                    const count = tab === "ALL" ? appointments.length : appointments.filter(a => a.status === tab).length;
                    return (
                        <button key={tab} onClick={() => setActiveFilter(tab)}
                            className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
                            style={activeFilter === tab
                                ? { background: "linear-gradient(135deg,#4F46E5,#6366F1)", color: "white" }
                                : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(99,102,241,0.15)", color: "#94A3B8" }}>
                            {tab.replace("_", " ")} <span className="opacity-60 text-xs ml-1">({count})</span>
                        </button>
                    );
                })}
            </div>

            {/* List */}
            {filtered.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">📭</div>
                    <p className="text-lg font-semibold text-slate-200">No appointments found</p>
                    <p className="text-sm mt-1 text-slate-500">{activeFilter !== "ALL" ? `No ${activeFilter.replace("_", " ").toLowerCase()} appointments` : "No appointments in the system yet"}</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filtered.map(appt => {
                        const patientName = appt.patient?.user?.fullName || "—";
                        const doctorName = appt.doctor?.user?.fullName || "—";
                        const sc = STATUS_CHIP[appt.status] || STATUS_CHIP.CANCELLED;
                        return (
                            <div key={appt.id} className="rounded-2xl p-5 hover:border-indigo-400/20 transition-all" style={cardStyle}>
                                <div className="flex items-start justify-between gap-4 flex-wrap">
                                    <div className="flex items-start gap-3 flex-1 min-w-0">
                                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 text-indigo-300"
                                            style={{ background: "rgba(99,102,241,0.15)" }}>
                                            {patientName.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-200">{patientName}</p>
                                            <p className="text-xs text-indigo-400 font-medium mt-0.5">Dr. {doctorName}</p>
                                            <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-slate-500">
                                                <span>📅 {fmtDate(appt.slot?.startTime)}</span>
                                                <span>🕐 {fmtTime(appt.slot?.startTime)}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 flex-shrink-0">
                                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                                            style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>
                                            {STATUS_ICONS[appt.status]} {appt.status.replace("_", " ")}
                                        </span>
                                        <select value={appt.status} disabled={updatingId === appt.id}
                                            onChange={e => handleStatusChange(appt.id, e.target.value)}
                                            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white focus:outline-none disabled:opacity-50 cursor-pointer transition-all"
                                            style={{ background: "rgba(8,16,40,0.8)", border: "1px solid rgba(99,102,241,0.2)" }}>
                                            {ALL_STATUSES.map(s => <option key={s} value={s} style={{ background: "#0B1739" }}>{s.replace("_", " ")}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Appointments;