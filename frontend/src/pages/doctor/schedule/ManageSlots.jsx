import { useState, useEffect, useCallback } from "react";
import {
    getDoctorAllSlots,
    createDoctorSlot,
    blockDoctorSlot,
    deleteDoctorSlot,
    applyLeave,
    getDoctorLeaves,
} from "../../../api/appointment.api";
import { getMyDoctorProfile } from "../../../api/doctor.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

/* ─── Helpers ──────────────────────────────────────────────── */
const fmtDate = (iso) =>
    iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
const fmtTime = (iso) =>
    iso ? new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }) : "—";
const toDateTimeLocal = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const STATUS_CHIP = {
    AVAILABLE: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399", icon: "✅" },
    BOOKED: { bg: "rgba(34,211,238,0.12)", border: "rgba(34,211,238,0.25)", text: "#22D3EE", icon: "📅" },
    BLOCKED: { bg: "rgba(100,116,139,0.15)", border: "rgba(100,116,139,0.3)", text: "#94A3B8", icon: "🚫" },
    COMPLETED: { bg: "rgba(168,85,247,0.12)", border: "rgba(168,85,247,0.3)", text: "#C084FC", icon: "✔️" },
};

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const modalStyle = { background: "#0B1739", border: "1px solid rgba(34,211,238,0.12)" };
const inputCls = "w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all";
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.08)" };
const labelCls = "block text-sm font-semibold text-slate-400 mb-1.5";

const FILTERS = ["ALL", "AVAILABLE", "BOOKED", "BLOCKED", "COMPLETED"];

/* ─── Modal Shell ──────────────────────────────────────────── */
function ModalShell({ title, onClose, children }) {
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="rounded-2xl shadow-2xl w-full max-w-md" style={modalStyle}>
                <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                    <h2 className="text-xl font-bold text-white">{title}</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none">×</button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
}

function FormError({ msg }) {
    if (!msg) return null;
    return (
        <div className="rounded-lg px-4 py-3 text-sm text-red-400 mb-4"
            style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{msg}</div>
    );
}

function ModalActions({ saving, submitLabel, submitStyle, onCancel }) {
    return (
        <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving}
                className="flex-1 text-white font-semibold py-2.5 rounded-xl transition-all disabled:opacity-50"
                style={submitStyle}>
                {saving ? "Saving..." : submitLabel}
            </button>
            <button type="button" onClick={onCancel}
                className="flex-1 font-semibold py-2.5 rounded-xl transition-all text-slate-300 hover:text-white"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                Cancel
            </button>
        </div>
    );
}

/* ─── Create Slot Modal ────────────────────────────────────── */
function CreateSlotModal({ onClose, onSave }) {
    const [form, setForm] = useState({ startTime: "", endTime: "" });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = (e) => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setError(""); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError("");
        const start = new Date(form.startTime), end = new Date(form.endTime);
        if (isNaN(start) || isNaN(end)) return setError("Invalid date/time.");
        if (end <= start) return setError("End time must be after start time.");
        if (start < new Date()) return setError("Cannot create slots in the past.");
        setSaving(true);
        try { await onSave(form); }
        catch (err) { setError(err.response?.data?.message || "Failed to create slot."); }
        finally { setSaving(false); }
    };

    return (
        <ModalShell title="Create Appointment Slot" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <FormError msg={error} />
                <div>
                    <label className={labelCls}>Start Date & Time <span className="text-red-500">*</span></label>
                    <input type="datetime-local" name="startTime" value={form.startTime} onChange={handleChange}
                        required className={inputCls} style={inputStyle} />
                </div>
                <div>
                    <label className={labelCls}>End Date & Time <span className="text-red-500">*</span></label>
                    <input type="datetime-local" name="endTime" value={form.endTime} onChange={handleChange}
                        required className={inputCls} style={inputStyle} />
                </div>
                <ModalActions saving={saving} submitLabel="Create Slot"
                    submitStyle={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }} onCancel={onClose} />
            </form>
        </ModalShell>
    );
}

/* ─── Apply Leave Modal ────────────────────────────────────── */
function LeaveModal({ onClose, onSave }) {
    const [form, setForm] = useState({ startDate: "", endDate: "", reason: "" });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const today = new Date().toISOString().split("T")[0];

    const handleChange = (e) => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setError(""); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError("");
        if (!form.startDate || !form.endDate || !form.reason.trim()) return setError("All fields are required.");
        if (new Date(form.startDate) > new Date(form.endDate)) return setError("Start date cannot be after end date.");
        setSaving(true);
        try { await onSave(form); }
        catch (err) { setError(err.response?.data?.message || "Failed to apply leave."); }
        finally { setSaving(false); }
    };

    return (
        <ModalShell title="Apply for Leave" onClose={onClose}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <FormError msg={error} />
                <div>
                    <label className={labelCls}>Start Date <span className="text-red-500">*</span></label>
                    <input type="date" name="startDate" value={form.startDate} onChange={handleChange}
                        min={today} required className={inputCls} style={inputStyle} />
                </div>
                <div>
                    <label className={labelCls}>End Date <span className="text-red-500">*</span></label>
                    <input type="date" name="endDate" value={form.endDate} onChange={handleChange}
                        min={form.startDate || today} required className={inputCls} style={inputStyle} />
                </div>
                <div>
                    <label className={labelCls}>Reason <span className="text-red-500">*</span></label>
                    <textarea name="reason" value={form.reason} onChange={handleChange} rows={3}
                        placeholder="e.g. Medical conference, Personal leave..."
                        required className={`${inputCls} resize-none`} style={inputStyle} />
                </div>
                <ModalActions saving={saving} submitLabel="Apply Leave"
                    submitStyle={{ background: "linear-gradient(135deg,#C2410C,#EA580C)" }} onCancel={onClose} />
            </form>
        </ModalShell>
    );
}

/* ─── Main ManageSlots Component ───────────────────────────── */
function ManageSlots() {
    const [slots, setSlots] = useState([]);
    const [leaves, setLeaves] = useState([]);
    const [doctorProfile, setDoctorProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("SLOTS");
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [alert, setAlert] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);
    const [showCreateSlot, setShowCreateSlot] = useState(false);
    const [showLeaveModal, setShowLeaveModal] = useState(false);

    const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 4000); };

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [slotsRes, profileRes] = await Promise.all([getDoctorAllSlots(), getMyDoctorProfile()]);
            const profileData = profileRes.data || profileRes;
            setSlots(slotsRes.data || []);
            setDoctorProfile(profileData);
            if (profileData?.id) {
                const leavesRes = await getDoctorLeaves(profileData.id);
                setLeaves(leavesRes.data || []);
            }
        } catch (err) { showAlert("error", err.response?.data?.message || "Failed to load slot data."); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleCreateSlot = async (form) => {
        await createDoctorSlot(form); setShowCreateSlot(false);
        showAlert("success", "Slot created successfully."); await fetchData();
    };

    const handleBlock = async (slotId) => {
        if (!window.confirm("Block this slot? Patients will not be able to book it.")) return;
        setActionLoading(slotId + "block");
        try {
            await blockDoctorSlot(slotId);
            setSlots(prev => prev.map(s => s.id === slotId ? { ...s, status: "BLOCKED" } : s));
            showAlert("success", "Slot blocked.");
        } catch (err) { showAlert("error", err.response?.data?.message || "Failed to block slot."); }
        finally { setActionLoading(null); }
    };

    const handleDelete = async (slotId) => {
        if (!window.confirm("Delete this slot permanently?")) return;
        setActionLoading(slotId + "delete");
        try {
            await deleteDoctorSlot(slotId);
            setSlots(prev => prev.filter(s => s.id !== slotId));
            showAlert("success", "Slot deleted.");
        } catch (err) { showAlert("error", err.response?.data?.message || "Failed to delete slot."); }
        finally { setActionLoading(null); }
    };

    const handleApplyLeave = async (form) => {
        await applyLeave(form); setShowLeaveModal(false);
        showAlert("success", "Leave application submitted."); await fetchData();
    };

    const counts = FILTERS.reduce((acc, f) => {
        acc[f] = f === "ALL" ? slots.length : slots.filter(s => s.status === f).length;
        return acc;
    }, {});

    const filteredSlots = activeFilter === "ALL" ? slots : slots.filter(s => s.status === activeFilter);
    const slotsByDate = filteredSlots.reduce((acc, slot) => {
        const date = new Date(slot.startTime).toDateString();
        if (!acc[date]) acc[date] = [];
        acc[date].push(slot);
        return acc;
    }, {});

    if (loading) return <LoadingSpinner message="Loading slots..." />;

    const STAT_CARDS = [
        { status: "AVAILABLE", icon: "✅" },
        { status: "BOOKED", icon: "📅" },
        { status: "BLOCKED", icon: "🚫" },
        { status: "COMPLETED", icon: "✔️" },
    ];

    return (
        <div>
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                    <h1 className="text-3xl font-black text-white">Slot Management</h1>
                    <p className="text-slate-400 mt-1">Manage appointment slots and leaves</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setShowLeaveModal(true)}
                        className="flex items-center gap-2 text-white font-semibold px-4 py-2.5 rounded-xl transition-all text-sm"
                        style={{ background: "linear-gradient(135deg,#C2410C,#EA580C)" }}>
                        🏖️ Apply Leave
                    </button>
                    <button onClick={() => setShowCreateSlot(true)}
                        className="flex items-center gap-2 text-white font-semibold px-4 py-2.5 rounded-xl transition-all text-sm"
                        style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                        + New Slot
                    </button>
                </div>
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

            {/* Sub-tabs */}
            <div className="flex gap-2 mb-5 pb-3" style={{ borderBottom: "1px solid rgba(34,211,238,0.06)" }}>
                {["SLOTS", "LEAVES"].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                        className="px-5 py-2 rounded-lg text-sm font-semibold transition-all"
                        style={activeTab === tab
                            ? { background: "linear-gradient(135deg,#0F766E,#0D9488)", color: "white" }
                            : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(34,211,238,0.08)", color: "#94A3B8" }}>
                        {tab === "SLOTS" ? "📅 Slots" : "🏖️ Leaves"}
                    </button>
                ))}
            </div>

            {/* ── SLOTS TAB ─────────────────────────────── */}
            {activeTab === "SLOTS" && (
                <>
                    {/* Summary cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
                        {STAT_CARDS.map(({ status, icon }) => {
                            const sc = STATUS_CHIP[status];
                            return (
                                <div key={status} className="rounded-2xl p-4 flex items-center gap-3"
                                    style={{ background: sc.bg, border: `1px solid ${sc.border}` }}>
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                                        style={{ background: "rgba(255,255,255,0.06)" }}>{icon}</div>
                                    <div>
                                        <p className="text-xs font-medium" style={{ color: sc.text }}>{status}</p>
                                        <p className="text-2xl font-bold text-white">{counts[status]}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Filter tabs */}
                    <div className="flex flex-wrap gap-2 mb-5">
                        {FILTERS.map(f => (
                            <button key={f} onClick={() => setActiveFilter(f)}
                                className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
                                style={activeFilter === f
                                    ? { background: "linear-gradient(135deg,#0F766E,#0D9488)", color: "white" }
                                    : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(34,211,238,0.1)", color: "#94A3B8" }}>
                                {f} <span className="opacity-70 ml-0.5">({counts[f]})</span>
                            </button>
                        ))}
                    </div>

                    {filteredSlots.length === 0 ? (
                        <div className="rounded-2xl text-center py-16" style={cardStyle}>
                            <div className="text-5xl mb-3">📅</div>
                            <p className="text-lg font-semibold text-slate-200">No slots found</p>
                            <p className="text-sm mt-1 text-slate-500">Click "+ New Slot" to create your first appointment slot.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {Object.entries(slotsByDate).map(([date, dateSlots]) => (
                                <div key={date}>
                                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">📅 {date}</p>
                                    <div className="grid gap-3">
                                        {dateSlots.map(slot => {
                                            const sc = STATUS_CHIP[slot.status] || STATUS_CHIP.BLOCKED;
                                            const patientName = slot.appointment?.patient?.user?.fullName;
                                            return (
                                                <div key={slot.id} className="rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-cyan-400/20 transition-all" style={cardStyle}>
                                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                                        <div className="text-center flex-shrink-0 w-16">
                                                            <p className="text-base font-bold text-white leading-none">{fmtTime(slot.startTime)}</p>
                                                            <p className="text-xs text-slate-500 mt-0.5">{fmtTime(slot.endTime)}</p>
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold"
                                                                style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>
                                                                {sc.icon} {slot.status}
                                                            </span>
                                                            {patientName && <p className="text-sm text-slate-400 mt-1">👤 {patientName}</p>}
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2 flex-shrink-0">
                                                        {slot.status === "AVAILABLE" && (
                                                            <button onClick={() => handleBlock(slot.id)} disabled={actionLoading === slot.id + "block"}
                                                                className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all disabled:opacity-50 text-yellow-400"
                                                                style={{ background: "rgba(234,179,8,0.1)", border: "1px solid rgba(234,179,8,0.2)" }}>
                                                                {actionLoading === slot.id + "block" ? "..." : "🚫 Block"}
                                                            </button>
                                                        )}
                                                        {slot.status !== "BOOKED" && slot.status !== "COMPLETED" && (
                                                            <button onClick={() => handleDelete(slot.id)} disabled={actionLoading === slot.id + "delete"}
                                                                className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all disabled:opacity-50 text-red-400"
                                                                style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                                                {actionLoading === slot.id + "delete" ? "..." : "🗑 Delete"}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* ── LEAVES TAB ────────────────────────────── */}
            {activeTab === "LEAVES" && (
                <div>
                    {leaves.length === 0 ? (
                        <div className="rounded-2xl text-center py-16" style={cardStyle}>
                            <div className="text-5xl mb-3">🏖️</div>
                            <p className="text-lg font-semibold text-slate-200">No leaves applied</p>
                            <p className="text-sm mt-1 text-slate-500">Use "Apply Leave" to block your calendar.</p>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {leaves.map(leave => {
                                const isUpcoming = new Date(leave.startDate) >= new Date();
                                return (
                                    <div key={leave.id} className="rounded-2xl p-5 hover:border-orange-400/20 transition-all" style={cardStyle}>
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xl">🏖️</span>
                                                    <p className="font-bold text-slate-200">{fmtDate(leave.startDate)} – {fmtDate(leave.endDate)}</p>
                                                </div>
                                                <p className="text-sm text-slate-400">{leave.reason}</p>
                                            </div>
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold flex-shrink-0"
                                                style={isUpcoming
                                                    ? { background: "rgba(249,115,22,0.12)", border: "1px solid rgba(249,115,22,0.3)", color: "#FB923C" }
                                                    : { background: "rgba(100,116,139,0.15)", border: "1px solid rgba(100,116,139,0.3)", color: "#94A3B8" }}>
                                                {isUpcoming ? "Upcoming" : "Past"}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Modals */}
            {showCreateSlot && <CreateSlotModal onClose={() => setShowCreateSlot(false)} onSave={handleCreateSlot} />}
            {showLeaveModal && <LeaveModal onClose={() => setShowLeaveModal(false)} onSave={handleApplyLeave} />}
        </div>
    );
}

export default ManageSlots;
