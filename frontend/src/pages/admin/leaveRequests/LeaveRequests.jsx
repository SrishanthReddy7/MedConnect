import { useEffect, useState } from "react";
import { getPendingLeaves, approveLeave, rejectLeave } from "../../../api/admin.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };

const STATUS_BADGE = {
    PENDING: { bg: "rgba(234,179,8,0.12)", border: "rgba(234,179,8,0.3)", text: "#FCD34D" },
    APPROVED: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399" },
    REJECTED: { bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.3)", text: "#F87171" },
};

const formatDate = d => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const dayCount = (start, end) => Math.ceil((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24)) + 1;

export default function LeaveRequests() {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [processing, setProcessing] = useState(null);

    const showAlert = (type, msg) => { setAlert({ type, msg }); setTimeout(() => setAlert(null), 4000); };

    const fetchLeaves = async () => {
        setLoading(true);
        try { const r = await getPendingLeaves(); setLeaves(r.data || []); }
        catch (err) { showAlert("error", err.response?.data?.message || "Failed to load leave requests."); }
        finally { setLoading(false); }
    };
    useEffect(() => { fetchLeaves(); }, []);

    const handleApprove = async (leaveId) => {
        if (processing) return;
        setProcessing(leaveId);
        try {
            await approveLeave(leaveId);
            setLeaves(prev => prev.filter(l => l.id !== leaveId));
            showAlert("success", "Leave approved successfully.");
        } catch (err) { showAlert("error", err.response?.data?.message || "Failed to approve leave."); }
        finally { setProcessing(null); }
    };

    const handleReject = async (leaveId) => {
        if (processing) return;
        setProcessing(leaveId);
        try {
            await rejectLeave(leaveId);
            setLeaves(prev => prev.filter(l => l.id !== leaveId));
            showAlert("success", "Leave rejected.");
        } catch (err) { showAlert("error", err.response?.data?.message || "Failed to reject leave."); }
        finally { setProcessing(null); }
    };

    return (
        <div>
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-1">
                    <h1 className="text-3xl font-black text-white">Leave Requests</h1>
                    {leaves.length > 0 && (
                        <span className="px-2.5 py-0.5 text-xs font-bold rounded-full text-white"
                            style={{ background: "rgba(234,179,8,0.7)" }}>
                            {leaves.length} pending
                        </span>
                    )}
                </div>
                <p className="text-slate-400 text-sm">Review and approve or reject leave applications from doctors in your hospital.</p>
            </div>

            {/* Alert */}
            {alert && (
                <div className="mb-6 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2"
                    style={alert.type === "success"
                        ? { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34D399" }
                        : { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171" }}>
                    <span>{alert.type === "success" ? "✅" : "❌"}</span>
                    {alert.msg}
                </div>
            )}

            {loading ? <LoadingSpinner message="Loading leave requests…" /> :
                leaves.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
                        <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl"
                            style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>📝</div>
                        <h3 className="text-lg font-semibold text-slate-200">No Pending Leave Requests</h3>
                        <p className="text-slate-500 text-sm max-w-xs">All doctor leave requests have been reviewed. New requests will appear here.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {leaves.map(leave => {
                            const doctor = leave.doctor;
                            const user = doctor?.user;
                            const dept = doctor?.department;
                            const days = dayCount(leave.startDate, leave.endDate);
                            const isProc = processing === leave.id;
                            const sc = STATUS_BADGE[leave.status] || STATUS_BADGE.PENDING;

                            return (
                                <div key={leave.id} className="rounded-2xl p-6 hover:border-indigo-400/20 transition-all" style={cardStyle}>
                                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                                        {/* Doctor Info */}
                                        <div className="flex items-start gap-4 flex-1 min-w-0">
                                            <div className="w-11 h-11 rounded-full flex items-center justify-center text-indigo-300 font-bold text-lg flex-shrink-0"
                                                style={{ background: "rgba(99,102,241,0.15)" }}>
                                                {(user?.fullName || "D").charAt(0).toUpperCase()}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                                                    <p className="font-semibold text-slate-200">{user?.fullName || "Unknown Doctor"}</p>
                                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
                                                        style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>
                                                        {leave.status}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-indigo-400 font-medium mb-3">
                                                    {doctor?.specialization || "—"}
                                                    {dept?.name && <span className="text-slate-500 font-normal"> · {dept.name}</span>}
                                                </p>
                                                {/* Leave period */}
                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                    {[
                                                        { label: "From", val: formatDate(leave.startDate), accent: false },
                                                        { label: "To", val: formatDate(leave.endDate), accent: false },
                                                        { label: "Duration", val: `${days} day${days !== 1 ? "s" : ""}`, accent: true },
                                                    ].map(({ label, val, accent }) => (
                                                        <div key={label} className="rounded-xl px-3 py-2"
                                                            style={{ background: accent ? "rgba(99,102,241,0.08)" : "rgba(255,255,255,0.04)", border: `1px solid ${accent ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.04)"}` }}>
                                                            <p className="text-xs mb-0.5" style={{ color: accent ? "#818CF8" : "#64748B" }}>{label}</p>
                                                            <p className="text-sm font-semibold" style={{ color: accent ? "#A5B4FC" : "#CBD5E1" }}>{val}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                                {/* Reason */}
                                                {leave.reason && (
                                                    <div className="mt-3 rounded-xl px-3 py-2" style={{ background: "rgba(234,179,8,0.06)", border: "1px solid rgba(234,179,8,0.15)" }}>
                                                        <p className="text-xs text-yellow-500 mb-0.5 font-medium">Reason</p>
                                                        <p className="text-sm text-slate-300">{leave.reason}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        {/* Action buttons */}
                                        <div className="flex sm:flex-col gap-2 sm:min-w-[120px]">
                                            <button onClick={() => handleApprove(leave.id)} disabled={isProc}
                                                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl transition-all disabled:opacity-60 text-emerald-400"
                                                style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)" }}>
                                                {isProc ? <span className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" /> : "✅"}
                                                Approve
                                            </button>
                                            <button onClick={() => handleReject(leave.id)} disabled={isProc}
                                                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl transition-all disabled:opacity-60 text-red-400"
                                                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)" }}>
                                                {isProc ? <span className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" /> : "❌"}
                                                Reject
                                            </button>
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-3 flex items-center gap-1.5 text-xs text-slate-600" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                                        <span>📋</span> Applied on {formatDate(leave.createdAt)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
        </div>
    );
}
