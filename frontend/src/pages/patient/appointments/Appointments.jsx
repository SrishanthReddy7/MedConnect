import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getMyAppointments } from "../../../api/patient.api";
import { cancelAppointment, rescheduleAppointment, getAvailableSlots } from "../../../api/appointment.api";

const FILTERS = ["ALL", "PENDING", "CONFIRMED", "CHECKED_IN", "RESCHEDULED", "COMPLETED", "CANCELLED", "NO_SHOW"];

const STATUS_STYLES = {
    PENDING: { bg: "rgba(234,179,8,0.15)", border: "rgba(234,179,8,0.3)", text: "#FCD34D" },
    CONFIRMED: { bg: "rgba(34,211,238,0.12)", border: "rgba(34,211,238,0.25)", text: "#22D3EE" },
    CHECKED_IN: { bg: "rgba(168,85,247,0.15)", border: "rgba(168,85,247,0.3)", text: "#C084FC" },
    COMPLETED: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399" },
    CANCELLED: { bg: "rgba(100,116,139,0.15)", border: "rgba(100,116,139,0.3)", text: "#94A3B8" },
    NO_SHOW: { bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.3)", text: "#F87171" },
    RESCHEDULED: { bg: "rgba(249,115,22,0.12)", border: "rgba(249,115,22,0.3)", text: "#FB923C" },
};
const STATUS_ICONS = { PENDING: "⏳", CONFIRMED: "✅", CHECKED_IN: "📋", COMPLETED: "🎉", CANCELLED: "❌", NO_SHOW: "👻", RESCHEDULED: "🔄" };

const fmtDate = iso => iso ? new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "—";
const fmtTime = iso => iso ? new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : "—";
const canCancel = s => ["PENDING", "CONFIRMED", "RESCHEDULED"].includes(s);
const canReschedule = s => ["PENDING", "CONFIRMED", "RESCHEDULED"].includes(s);

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const modalStyle = { background: "#0B1739", border: "1px solid rgba(34,211,238,0.12)" };

function Alert({ type, message, onClose }) {
    return (
        <div className="flex items-center justify-between rounded-xl px-4 py-3 mb-4 text-sm font-medium"
            style={type === "success"
                ? { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34D399" }
                : { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171" }}>
            <span>{message}</span>
            <button onClick={onClose} className="ml-4 text-lg leading-none opacity-60 hover:opacity-100">×</button>
        </div>
    );
}

function RescheduleModal({ appointment, onClose, onConfirm }) {
    const [slots, setSlots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [saving, setSaving] = useState(false);

    const doctorId = appointment.doctor?.id || appointment.doctorId;

    useEffect(() => {
        if (!doctorId) { setError("Doctor information not available."); setLoading(false); return; }
        getAvailableSlots(doctorId)
            .then(r => setSlots(r.data || []))
            .catch(() => setError("Failed to load available slots."))
            .finally(() => setLoading(false));
    }, [doctorId]);

    const handleSubmit = async () => {
        if (!selectedSlot) return;
        setSaving(true);
        try { await onConfirm(appointment.id, selectedSlot.id); onClose(); }
        catch (err) { setError(err.response?.data?.message || "Reschedule failed."); setSaving(false); }
    };

    const byDate = slots.reduce((acc, slot) => {
        const d = new Date(slot.startTime).toDateString();
        if (!acc[d]) acc[d] = [];
        acc[d].push(slot);
        return acc;
    }, {});

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
            <div className="rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col" style={modalStyle}>
                <div className="flex items-center justify-between px-6 py-5 flex-shrink-0" style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                    <div>
                        <h2 className="text-xl font-bold text-white">Reschedule Appointment</h2>
                        <p className="text-sm text-slate-500 mt-0.5">Dr. {appointment.doctor?.user?.fullName || "—"}</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none transition-colors">×</button>
                </div>
                <div className="overflow-y-auto flex-1 p-6">
                    {error && <div className="rounded-xl px-4 py-3 text-sm text-red-400 mb-4" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{error}</div>}
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : slots.length === 0 ? (
                        <div className="text-center py-10 text-slate-500">
                            <div className="text-4xl mb-2">📅</div>
                            <p className="font-semibold text-slate-400">No available slots</p>
                            <p className="text-sm mt-1">This doctor has no open slots right now.</p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {Object.entries(byDate).map(([date, dateSlots]) => (
                                <div key={date}>
                                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">📅 {date}</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        {dateSlots.map(slot => (
                                            <button key={slot.id} onClick={() => setSelectedSlot(slot)}
                                                className="rounded-xl p-3 text-center text-sm font-semibold transition-all"
                                                style={selectedSlot?.id === slot.id
                                                    ? { background: "rgba(45,212,191,0.12)", border: "1px solid rgba(45,212,191,0.4)", color: "#2DD4BF" }
                                                    : { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#94A3B8" }}>
                                                <p>{fmtTime(slot.startTime)}</p>
                                                <p className="text-xs font-normal opacity-60 mt-0.5">to {fmtTime(slot.endTime)}</p>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="flex gap-3 px-6 py-4 flex-shrink-0" style={{ borderTop: "1px solid rgba(34,211,238,0.08)" }}>
                    <button onClick={handleSubmit} disabled={!selectedSlot || saving}
                        className="flex-1 text-white font-semibold py-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                        {saving ? "Rescheduling..." : "Confirm Reschedule"}
                    </button>
                    <button onClick={onClose} className="flex-1 font-semibold py-2.5 rounded-xl transition-all text-slate-300 hover:text-white"
                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
}

function AppointmentCard({ appt, onCancel, onReschedule }) {
    const [actionLoading, setActionLoading] = useState(null);
    const doctorName = appt.doctor?.user?.fullName || "—";
    const specialization = appt.doctor?.specialization || "";
    const dept = appt.doctor?.department?.name || "";
    const status = appt.status;
    const sc = STATUS_STYLES[status] || STATUS_STYLES.PENDING;

    const handleCancel = async () => {
        if (!window.confirm("Cancel this appointment?")) return;
        setActionLoading("cancel");
        try { await onCancel(appt.id); } finally { setActionLoading(null); }
    };

    return (
        <div className="rounded-2xl p-5 hover:border-cyan-400/20 transition-all" style={cardStyle}>
            <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 text-teal-300"
                        style={{ background: "rgba(45,212,191,0.12)" }}>
                        {doctorName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                        <p className="font-semibold text-slate-200">Dr. {doctorName}</p>
                        {(specialization || dept) && <p className="text-xs text-teal-400 font-medium mt-0.5">{[specialization, dept].filter(Boolean).join(" · ")}</p>}
                        <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                            <span>📅 {fmtDate(appt.slot?.startTime)}</span>
                            <span>🕐 {fmtTime(appt.slot?.startTime)}{appt.slot?.endTime && <> – {fmtTime(appt.slot.endTime)}</>}</span>
                        </div>
                    </div>
                </div>
                <span className="flex-shrink-0 px-2.5 py-0.5 rounded-full text-xs font-bold"
                    style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>
                    {STATUS_ICONS[status]} {status.replace("_", " ")}
                </span>
            </div>

            {(canCancel(status) || canReschedule(status)) && (
                <div className="flex flex-wrap gap-2 mt-4 pt-4" style={{ borderTop: "1px solid rgba(34,211,238,0.06)" }}>
                    {canReschedule(status) && (
                        <button onClick={() => onReschedule(appt)}
                            className="px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors text-teal-400 hover:text-teal-300"
                            style={{ background: "rgba(45,212,191,0.08)", border: "1px solid rgba(45,212,191,0.2)" }}>
                            🔄 Reschedule
                        </button>
                    )}
                    {canCancel(status) && (
                        <button onClick={handleCancel} disabled={actionLoading === "cancel"}
                            className="px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors text-red-400 hover:text-red-300 disabled:opacity-50"
                            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                            {actionLoading === "cancel" ? "Cancelling..." : "❌ Cancel"}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

function Appointments() {
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [alert, setAlert] = useState(null);
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [rescheduleTarget, setRescheduleTarget] = useState(null);

    const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 4500); };

    const fetchData = useCallback(async () => {
        try { const response = await getMyAppointments(); setAppointments(response.data || []); }
        catch (err) { setError(err.response?.data?.message || "Failed to load appointments."); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleCancel = async (appointmentId) => {
        try { await cancelAppointment(appointmentId); showAlert("success", "Appointment cancelled successfully."); await fetchData(); }
        catch (err) { showAlert("error", err.response?.data?.message || "Failed to cancel appointment."); }
    };

    const handleRescheduleConfirm = async (appointmentId, newSlotId) => {
        await rescheduleAppointment(appointmentId, newSlotId);
        showAlert("success", "Appointment rescheduled successfully.");
        await fetchData();
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="flex items-center gap-3 text-slate-400">
                <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                <span>Loading appointments...</span>
            </div>
        </div>
    );

    const filtered = activeFilter === "ALL" ? appointments : appointments.filter(a => a.status === activeFilter);

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-black text-white">My Appointments</h1>
                    <p className="text-slate-400 mt-1">View, cancel, or reschedule your appointments</p>
                </div>
                <button onClick={() => navigate("/patient/book-appointment")}
                    className="flex items-center gap-2 text-white font-semibold px-4 py-2.5 rounded-xl transition-all text-sm"
                    style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                    + Book New
                </button>
            </div>

            {error && <div className="rounded-xl px-4 py-3 mb-4 text-sm text-red-400" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{error}</div>}
            {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
                {FILTERS.map(tab => {
                    const count = tab === "ALL" ? appointments.length : appointments.filter(a => a.status === tab).length;
                    if (tab !== "ALL" && count === 0) return null;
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

            {/* List */}
            {filtered.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">📭</div>
                    <p className="text-lg font-semibold text-slate-200">No appointments found</p>
                    <p className="text-sm mt-1 text-slate-500">
                        {activeFilter !== "ALL" ? `No ${activeFilter.replace("_", " ").toLowerCase()} appointments` : "You have no appointments yet"}
                    </p>
                    <button onClick={() => navigate("/patient/book-appointment")}
                        className="mt-5 inline-flex items-center gap-2 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm"
                        style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                        + Book your first appointment
                    </button>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filtered.map(appt => (
                        <AppointmentCard key={appt.id} appt={appt} onCancel={handleCancel} onReschedule={a => setRescheduleTarget(a)} />
                    ))}
                </div>
            )}

            {rescheduleTarget && (
                <RescheduleModal appointment={rescheduleTarget} onClose={() => setRescheduleTarget(null)} onConfirm={handleRescheduleConfirm} />
            )}
        </div>
    );
}

export default Appointments;
