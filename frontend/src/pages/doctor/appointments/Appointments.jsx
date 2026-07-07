import { useEffect, useState, useCallback } from "react";
import {
    getDoctorAppointments, confirmAppointment,
    checkInAppointment, completeAppointment, markNoShow,
} from "../../../api/appointment.api";
import StatusBadge from "../../../components/patient/StatusBadge";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const FILTER_TABS = ["ALL", "PENDING", "CONFIRMED", "CHECKED_IN", "COMPLETED", "NO_SHOW"];

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };

function AppointmentCard({ appointment, onAction }) {
    const [loading, setLoading] = useState(false);
    const handleAction = async (action) => { setLoading(true); await onAction(appointment.id, action); setLoading(false); };
    const { status, patient, slot } = appointment;
    const patientName = patient?.user?.fullName || "Unknown";
    const dateStr = slot?.startTime ? new Date(slot.startTime).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "—";
    const timeStr = slot?.startTime ? new Date(slot.startTime).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—";

    const btnBase = "px-4 py-1.5 text-sm font-semibold rounded-lg transition-all disabled:opacity-50 text-white";

    return (
        <div className="rounded-2xl p-5 hover:border-cyan-400/20 transition-all" style={cardStyle}>
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-cyan-300 flex-shrink-0"
                            style={{ background: "rgba(34,211,238,0.12)" }}>
                            {patientName.charAt(0).toUpperCase()}
                        </div>
                        <h3 className="font-semibold text-slate-200 text-base truncate">{patientName}</h3>
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-slate-500">
                        <span>📅 {dateStr}</span>
                        <span>🕐 {timeStr}</span>
                        {patient?.user?.phone && <span>📞 {patient.user.phone}</span>}
                    </div>
                </div>
                <StatusBadge status={status} />
            </div>

            {!["COMPLETED", "CANCELLED", "NO_SHOW"].includes(status) && (
                <div className="flex flex-wrap gap-2 mt-4 pt-4" style={{ borderTop: "1px solid rgba(34,211,238,0.06)" }}>
                    {status === "PENDING" && (
                        <button onClick={() => handleAction("confirm")} disabled={loading}
                            className={btnBase} style={{ background: "rgba(34,211,238,0.15)", color: "#22D3EE" }}>
                            {loading ? "..." : "✓ Confirm"}
                        </button>
                    )}
                    {status === "CONFIRMED" && (
                        <>
                            <button onClick={() => handleAction("checkin")} disabled={loading}
                                className={btnBase} style={{ background: "rgba(168,85,247,0.15)", color: "#C084FC" }}>
                                {loading ? "..." : "📋 Check In"}
                            </button>
                            <button onClick={() => handleAction("noshow")} disabled={loading}
                                className={btnBase} style={{ background: "rgba(239,68,68,0.1)", color: "#F87171" }}>
                                {loading ? "..." : "✕ No Show"}
                            </button>
                        </>
                    )}
                    {status === "CHECKED_IN" && (
                        <button onClick={() => handleAction("complete")} disabled={loading}
                            className={btnBase} style={{ background: "rgba(16,185,129,0.12)", color: "#34D399" }}>
                            {loading ? "..." : "🏁 Complete"}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

function Appointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [alert, setAlert] = useState(null);

    const fetchAppointments = useCallback(async () => {
        try { const r = await getDoctorAppointments(); setAppointments(r.data || []); }
        catch (err) { setAlert({ type: "error", message: err.response?.data?.message || "Failed to load appointments" }); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

    const handleAction = async (appointmentId, action) => {
        const msgs = { confirm: "Appointment confirmed.", checkin: "Patient checked in.", complete: "Appointment completed.", noshow: "Marked as no-show." };
        const fns = { confirm: confirmAppointment, checkin: checkInAppointment, complete: completeAppointment, noshow: markNoShow };
        try {
            await fns[action](appointmentId);
            setAlert({ type: "success", message: msgs[action] });
            await fetchAppointments();
        } catch (err) { setAlert({ type: "error", message: err.response?.data?.message || "Action failed." }); }
    };

    const filtered = activeFilter === "ALL" ? appointments : appointments.filter(a => a.status === activeFilter);
    if (loading) return <LoadingSpinner message="Loading appointments..." />;

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">My Appointments</h1>
                <p className="text-slate-400 mt-1">Manage and update your patient appointments</p>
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

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
                {FILTER_TABS.map(tab => {
                    const count = tab === "ALL" ? appointments.length : appointments.filter(a => a.status === tab).length;
                    return (
                        <button key={tab} onClick={() => setActiveFilter(tab)}
                            className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
                            style={activeFilter === tab
                                ? { background: "linear-gradient(135deg,#0F766E,#0D9488)", color: "white" }
                                : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(34,211,238,0.1)", color: "#94A3B8" }}>
                            {tab.replace("_", " ")} <span className="opacity-60 text-xs ml-1">({count})</span>
                        </button>
                    );
                })}
            </div>

            {filtered.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">📭</div>
                    <p className="text-lg font-semibold text-slate-200">No appointments found</p>
                    <p className="text-sm mt-1 text-slate-500">
                        {activeFilter !== "ALL" ? `No ${activeFilter.replace("_", " ").toLowerCase()} appointments` : "Your appointment list is empty"}
                    </p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filtered.map(apt => <AppointmentCard key={apt.id} appointment={apt} onAction={handleAction} />)}
                </div>
            )}
        </div>
    );
}

export default Appointments;
