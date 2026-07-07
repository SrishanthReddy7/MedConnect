import { useEffect, useState } from "react";
import { getDoctorReferrals, createReferral, acceptReferral, rejectReferral, completeReferral } from "../../../api/referrals.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const FILTERS = ["ALL", "SENT", "ACCEPTED", "BOOKED", "COMPLETED", "REJECTED"];

const STATUS_COLORS = {
    SENT: { bg: "rgba(34,211,238,0.12)", border: "rgba(34,211,238,0.25)", text: "#22D3EE" },
    ACCEPTED: { bg: "rgba(45,212,191,0.12)", border: "rgba(45,212,191,0.3)", text: "#2DD4BF" },
    BOOKED: { bg: "rgba(168,85,247,0.15)", border: "rgba(168,85,247,0.3)", text: "#C084FC" },
    COMPLETED: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399" },
    REJECTED: { bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.3)", text: "#F87171" },
};

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const modalStyle = { background: "#0B1739", border: "1px solid rgba(34,211,238,0.12)" };
const inputCls = "w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all";
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.1)" };
const labelCls = "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

function Referrals() {
    const [referrals, setReferrals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [alert, setAlert] = useState(null);
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [actionLoading, setActionLoading] = useState(null);
    const [showCreate, setShowCreate] = useState(false);
    const [createForm, setCreateForm] = useState({ patientId: "", receivingDoctorId: "", reason: "", notes: "" });
    const [createLoading, setCreateLoading] = useState(false);

    const currentUser = (() => { try { return JSON.parse(localStorage.getItem("user")) || {}; } catch { return {}; } })();

    const fetchReferrals = async () => {
        try { const r = await getDoctorReferrals(); setReferrals(r.data || []); }
        catch (e) { setError(e.response?.data?.message || "Failed to load referrals."); }
        finally { setLoading(false); }
    };
    useEffect(() => { fetchReferrals(); }, []);

    const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 4000); };

    const handleAction = async (action, referralId) => {
        setActionLoading(referralId + action);
        try {
            if (action === "accept") await acceptReferral(referralId);
            if (action === "reject") await rejectReferral(referralId);
            if (action === "complete") await completeReferral(referralId);
            showAlert("success", `Referral ${action}ed successfully.`);
            await fetchReferrals();
        } catch (e) { showAlert("error", e.response?.data?.message || `Failed to ${action} referral.`); }
        finally { setActionLoading(null); }
    };

    const handleCreateSubmit = async (e) => {
        e.preventDefault(); setCreateLoading(true);
        try {
            await createReferral({ patientId: createForm.patientId.trim(), receivingDoctorId: createForm.receivingDoctorId.trim(), reason: createForm.reason.trim(), notes: createForm.notes.trim() || undefined });
            showAlert("success", "Referral created successfully.");
            setShowCreate(false); setCreateForm({ patientId: "", receivingDoctorId: "", reason: "", notes: "" });
            await fetchReferrals();
        } catch (e) { showAlert("error", e.response?.data?.message || "Failed to create referral."); }
        finally { setCreateLoading(false); }
    };

    if (loading) return <LoadingSpinner message="Loading referrals..." />;

    const filtered = activeFilter === "ALL" ? referrals : referrals.filter(r => r.status === activeFilter);

    const btnStyle = (color) => ({ background: `rgba(${color},0.1)`, border: `1px solid rgba(${color},0.25)`, color: `rgba(${color},1)` });

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-black text-white">Referrals</h1>
                    <p className="text-slate-400 mt-1">Manage sent and received patient referrals</p>
                </div>
                <button onClick={() => setShowCreate(true)}
                    className="flex items-center gap-2 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-all"
                    style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                    + Create Referral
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

            {error && <div className="px-4 py-3 rounded-xl text-sm text-red-400 mb-4" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{error}</div>}

            <div className="flex flex-wrap gap-2 mb-6">
                {FILTERS.map(tab => {
                    const count = tab === "ALL" ? referrals.length : referrals.filter(r => r.status === tab).length;
                    return (
                        <button key={tab} onClick={() => setActiveFilter(tab)}
                            className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
                            style={activeFilter === tab
                                ? { background: "linear-gradient(135deg,#0F766E,#0D9488)", color: "white" }
                                : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(34,211,238,0.1)", color: "#94A3B8" }}>
                            {tab} <span className="opacity-60 text-xs ml-1">({count})</span>
                        </button>
                    );
                })}
            </div>

            {filtered.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">🔗</div>
                    <p className="text-lg font-semibold text-slate-200">No referrals found</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filtered.map(referral => {
                        const sc = STATUS_COLORS[referral.status] || STATUS_COLORS.SENT;
                        const fromDoc = referral.referringDoctor?.user?.fullName || "—";
                        const toDoc = referral.receivingDoctor?.user?.fullName || "—";
                        const patientName = referral.patient?.user?.fullName || "—";
                        const isReceiver = referral.receivingDoctor?.userId === currentUser.id;
                        return (
                            <div key={referral.id} className="rounded-2xl p-5" style={cardStyle}>
                                <div className="flex items-start gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap mb-2">
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                                                style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>{referral.status}</span>
                                            {isReceiver
                                                ? <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: "rgba(168,85,247,0.1)", border: "1px solid rgba(168,85,247,0.25)", color: "#C084FC" }}>Incoming</span>
                                                : <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.25)", color: "#2DD4BF" }}>Sent</span>
                                            }
                                        </div>
                                        <p className="text-sm text-slate-200 font-semibold">Patient: {patientName}</p>
                                        <p className="text-sm text-slate-400">From: Dr. {fromDoc} → To: Dr. {toDoc}</p>
                                        <p className="text-sm text-slate-400 mt-1"><span className="font-semibold text-slate-300">Reason:</span> {referral.reason}</p>
                                        {referral.notes && <p className="text-sm text-slate-500 italic mt-0.5">📝 {referral.notes}</p>}
                                        <p className="text-xs text-slate-600 mt-1">{new Date(referral.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                                    </div>
                                    <div className="flex flex-col gap-2 flex-shrink-0">
                                        {isReceiver && referral.status === "SENT" && (
                                            <>
                                                <button onClick={() => handleAction("accept", referral.id)} disabled={actionLoading === referral.id + "accept"}
                                                    className="text-xs font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 transition-all text-emerald-400"
                                                    style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)" }}>
                                                    ✅ Accept
                                                </button>
                                                <button onClick={() => handleAction("reject", referral.id)} disabled={actionLoading === referral.id + "reject"}
                                                    className="text-xs font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 transition-all text-red-400"
                                                    style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                                    ❌ Reject
                                                </button>
                                            </>
                                        )}
                                        {isReceiver && referral.status === "BOOKED" && (
                                            <button onClick={() => handleAction("complete", referral.id)} disabled={actionLoading === referral.id + "complete"}
                                                className="text-xs font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 transition-all text-emerald-400"
                                                style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)" }}>
                                                🎉 Complete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create Modal */}
            {showCreate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
                    <div className="rounded-2xl shadow-2xl w-full max-w-md p-6" style={modalStyle}>
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-xl font-bold text-white">Create Referral</h2>
                            <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white text-2xl leading-none">×</button>
                        </div>
                        <form onSubmit={handleCreateSubmit} className="space-y-4">
                            {[
                                { name: "patientId", label: "Patient ID", placeholder: "Patient UUID", required: true },
                                { name: "receivingDoctorId", label: "Specialist Doctor ID", placeholder: "Receiving Doctor UUID", required: true },
                                { name: "reason", label: "Reason for Referral", placeholder: "e.g. Cardiology consultation", required: true },
                            ].map(({ name, label, placeholder, required }) => (
                                <div key={name}>
                                    <label className={labelCls}>{label} {required && <span className="text-red-500">*</span>}</label>
                                    <input type="text" name={name} value={createForm[name]} onChange={e => setCreateForm(p => ({ ...p, [e.target.name]: e.target.value }))}
                                        placeholder={placeholder} required={required} className={inputCls} style={inputStyle} />
                                </div>
                            ))}
                            <div>
                                <label className={labelCls}>Notes (optional)</label>
                                <textarea name="notes" value={createForm.notes} onChange={e => setCreateForm(p => ({ ...p, [e.target.name]: e.target.value }))}
                                    rows={2} placeholder="Additional clinical notes..." className={`${inputCls} resize-none`} style={inputStyle} />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowCreate(false)}
                                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white transition-colors"
                                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                                    Cancel
                                </button>
                                <button type="submit" disabled={createLoading}
                                    className="flex-1 py-2.5 text-white rounded-xl text-sm font-semibold disabled:opacity-60 transition-all"
                                    style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                                    {createLoading ? "Creating..." : "Create Referral"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Referrals;
