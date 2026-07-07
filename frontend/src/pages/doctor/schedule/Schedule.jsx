import { useEffect, useState, useCallback } from "react";
import { getMySchedules, createSchedule, updateSchedule, deleteSchedule } from "../../../api/doctorSchedule.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const DAYS_OF_WEEK = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
const SLOT_DURATIONS = [15, 30, 45, 60];
const EMPTY_FORM = { dayOfWeek: "MONDAY", startTime: "", endTime: "", slotDuration: 30 };

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const modalStyle = { background: "#0B1739", border: "1px solid rgba(34,211,238,0.12)" };
const inputCls = "w-full rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-cyan-400/40 transition-all";
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.08)" };
const labelCls = "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

const toDateTimeLocal = (dateString) => {
    const date = new Date(dateString);
    const pad = n => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

function validateForm(form) {
    if (!form.startTime || !form.endTime) return "Start time and end time are required.";
    const start = new Date(form.startTime); const end = new Date(form.endTime);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return "Invalid date/time values.";
    if (end <= start) return "End time must be after start time.";
    if (!SLOT_DURATIONS.includes(Number(form.slotDuration))) return "Slot duration must be 15, 30, 45, or 60 minutes.";
    const weekdays = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
    const actualDay = weekdays[start.getUTCDay()];
    if (actualDay !== form.dayOfWeek) return `Day mismatch: start date falls on ${actualDay}, but you selected ${form.dayOfWeek}.`;
    return null;
}

function ScheduleModal({ mode, schedule, onClose, onSave }) {
    const [form, setForm] = useState(mode === "edit" && schedule
        ? { dayOfWeek: schedule.dayOfWeek || "MONDAY", startTime: schedule.startTime ? toDateTimeLocal(schedule.startTime) : "", endTime: schedule.endTime ? toDateTimeLocal(schedule.endTime) : "", slotDuration: schedule.slotDuration || 30 }
        : { ...EMPTY_FORM });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const handleChange = e => { const { name, value } = e.target; setForm(p => ({ ...p, [name]: value })); setError(""); };

    const handleSubmit = async e => {
        e.preventDefault(); setError("");
        const ve = validateForm(form);
        if (ve) { setError(ve); return; }
        setSaving(true);
        try { await onSave(form); }
        catch (err) { setError(err.response?.data?.message || "Failed to save schedule."); }
        finally { setSaving(false); }
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="rounded-2xl shadow-2xl w-full max-w-md" style={modalStyle}>
                <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                    <h2 className="text-xl font-bold text-white">{mode === "edit" ? "Edit Schedule" : "Add New Schedule"}</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none">×</button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {error && <div className="rounded-lg px-4 py-3 text-sm text-red-400" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{error}</div>}
                    <div>
                        <label className={labelCls}>Day of Week</label>
                        <select name="dayOfWeek" value={form.dayOfWeek} onChange={handleChange} required
                            className={inputCls} style={inputStyle}>
                            {DAYS_OF_WEEK.map(d => <option key={d} value={d} style={{ background: "#0B1739" }}>{d}</option>)}
                        </select>
                        <p className="text-xs text-slate-600 mt-1">Must match the day of your selected start date/time.</p>
                    </div>
                    <div>
                        <label className={labelCls}>Start Time</label>
                        <input type="datetime-local" name="startTime" value={form.startTime} onChange={handleChange} required className={inputCls} style={inputStyle} />
                    </div>
                    <div>
                        <label className={labelCls}>End Time</label>
                        <input type="datetime-local" name="endTime" value={form.endTime} onChange={handleChange} required className={inputCls} style={inputStyle} />
                    </div>
                    <div>
                        <label className={labelCls}>Slot Duration</label>
                        <select name="slotDuration" value={form.slotDuration} onChange={handleChange} required className={inputCls} style={inputStyle}>
                            {SLOT_DURATIONS.map(d => <option key={d} value={d} style={{ background: "#0B1739" }}>{d} minutes</option>)}
                        </select>
                    </div>
                    <div className="flex gap-3 pt-2">
                        <button type="submit" disabled={saving}
                            className="flex-1 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-50"
                            style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                            {saving ? "Saving..." : mode === "edit" ? "Save Changes" : "Add Schedule"}
                        </button>
                        <button type="button" onClick={onClose}
                            className="flex-1 font-semibold py-2.5 rounded-lg transition-all text-slate-300 hover:text-white"
                            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function Schedule() {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);
    const [alert, setAlert] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const fetchSchedules = useCallback(async () => {
        try { const r = await getMySchedules(); setSchedules(r.data || []); }
        catch (err) { setAlert({ type: "error", message: err.response?.data?.message || "Failed to load schedules" }); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { fetchSchedules(); }, [fetchSchedules]);

    const handleSave = async (form) => {
        const payload = { dayOfWeek: form.dayOfWeek, startTime: form.startTime, endTime: form.endTime, slotDuration: Number(form.slotDuration) };
        if (modal.mode === "edit") { await updateSchedule(modal.schedule.id, payload); setAlert({ type: "success", message: "Schedule updated." }); }
        else { await createSchedule(payload); setAlert({ type: "success", message: "Schedule created." }); }
        setModal(null); await fetchSchedules();
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this schedule?")) return;
        setDeletingId(id);
        try { await deleteSchedule(id); setAlert({ type: "success", message: "Schedule deleted." }); await fetchSchedules(); }
        catch (err) { setAlert({ type: "error", message: err.response?.data?.message || "Failed to delete." }); }
        finally { setDeletingId(null); }
    };

    const fmtTime = iso => iso ? new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "—";
    if (loading) return <LoadingSpinner message="Loading schedules..." />;

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-black text-white">My Schedule</h1>
                    <p className="text-slate-400 mt-1">Manage your weekly availability</p>
                </div>
                <button onClick={() => setModal({ mode: "add" })}
                    className="flex items-center gap-2 text-white font-semibold px-5 py-2.5 rounded-xl transition-all"
                    style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                    <span className="text-lg leading-none">+</span> Add Schedule
                </button>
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

            {schedules.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">🗓️</div>
                    <p className="text-lg font-semibold text-slate-200">No schedules configured</p>
                    <p className="text-sm mt-1 text-slate-500">Click "Add Schedule" to set your availability</p>
                </div>
            ) : (
                <div className="rounded-2xl overflow-hidden" style={cardStyle}>
                    <table className="w-full text-sm">
                        <thead style={{ background: "rgba(255,255,255,0.03)", borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                            <tr>
                                {["Day", "Start Time", "End Time", "Slot Duration", "Status", "Actions"].map((h, i) => (
                                    <th key={h} className={`${i === 5 ? "text-right pr-6" : "text-left"} text-slate-500 font-semibold px-4 py-4 text-xs uppercase tracking-wide`}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {schedules.map(sch => (
                                <tr key={sch.id} className="hover:bg-white/5 transition-colors" style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                                    <td className="px-4 py-4 font-semibold text-slate-200">{sch.dayOfWeek}</td>
                                    <td className="px-4 py-4 text-slate-400">{fmtTime(sch.startTime)}</td>
                                    <td className="px-4 py-4 text-slate-400">{fmtTime(sch.endTime)}</td>
                                    <td className="px-4 py-4 text-slate-400">{sch.slotDuration} min</td>
                                    <td className="px-4 py-4">
                                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
                                            style={sch.isActive
                                                ? { background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)", color: "#34D399" }
                                                : { background: "rgba(100,116,139,0.15)", border: "1px solid rgba(100,116,139,0.3)", color: "#94A3B8" }}>
                                            {sch.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => setModal({ mode: "edit", schedule: sch })}
                                                className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors text-yellow-400 hover:text-yellow-300"
                                                style={{ background: "rgba(234,179,8,0.1)", border: "1px solid rgba(234,179,8,0.2)" }}>
                                                Edit
                                            </button>
                                            <button onClick={() => handleDelete(sch.id)} disabled={deletingId === sch.id}
                                                className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors text-red-400 hover:text-red-300 disabled:opacity-50"
                                                style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                                {deletingId === sch.id ? "..." : "Delete"}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {modal && <ScheduleModal mode={modal.mode} schedule={modal.schedule} onClose={() => setModal(null)} onSave={handleSave} />}
        </div>
    );
}

export default Schedule;
