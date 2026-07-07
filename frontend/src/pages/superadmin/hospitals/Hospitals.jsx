import { useEffect, useState } from "react";
import { getOnboardingRequests, approveOnboarding, rejectOnboarding } from "../../../api/superadmin.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";
import StatusBadge from "../../../components/patient/StatusBadge";

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const modalStyle = { background: "#0B1739", border: "1px solid rgba(124,58,237,0.2)" };
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.08)" };

function Hospitals() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("PENDING");
    const [rejectingId, setRejectingId] = useState(null);
    const [rejectRemarks, setRejectRemarks] = useState("");
    const [actionLoading, setActionLoading] = useState(null);

    const fetchRequests = async () => {
        try {
            const res = await getOnboardingRequests();
            if (res.success) {
                setRequests(res.data || []);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load onboarding requests.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const showAlert = (type, message) => {
        setAlert({ type, message });
        setTimeout(() => setAlert(null), 4000);
    };

    const handleApprove = async (id) => {
        if (!window.confirm("Approve this hospital onboarding request? This will create the hospital profile immediately.")) return;
        setActionLoading(id);
        try {
            await approveOnboarding(id);
            showAlert("success", "Hospital request approved and profile created successfully!");
            await fetchRequests();
        } catch (err) {
            showAlert("error", err.response?.data?.message || "Failed to approve request.");
        } finally {
            setActionLoading(null);
        }
    };

    const handleRejectSubmit = async (e) => {
        e.preventDefault();
        if (!rejectRemarks.trim()) {
            alert("Please provide rejection remarks.");
            return;
        }
        setActionLoading(rejectingId);
        try {
            await rejectOnboarding(rejectingId, rejectRemarks);
            showAlert("success", "Hospital request rejected successfully.");
            setRejectingId(null);
            setRejectRemarks("");
            await fetchRequests();
        } catch (err) {
            showAlert("error", err.response?.data?.message || "Failed to reject request.");
        } finally {
            setActionLoading(null);
        }
    };

    if (loading) return <LoadingSpinner message="Loading onboarding requests..." />;

    const pendingRequests = requests.filter(r => r.status === "PENDING");
    const actionedRequests = requests.filter(r => r.status !== "PENDING");
    const displayed = activeTab === "PENDING" ? pendingRequests : actionedRequests;

    return (
        <div className="animate-fade-in">
            {/* Title */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-white">Hospital Onboarding Requests</h1>
                    <p className="text-slate-400 mt-1">Review onboarding applications and provision new clinics into the platform</p>
                </div>
            </div>

            {/* Alert */}
            {alert && (
                <div className="flex items-center justify-between rounded-xl px-4 py-3 mb-6 text-sm font-medium animate-slide-down"
                    style={alert.type === "success"
                        ? { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34D399" }
                        : { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171" }}>
                    <span>{alert.message}</span>
                    <button onClick={() => setAlert(null)} className="ml-4 text-lg leading-none opacity-60 hover:opacity-100">×</button>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="rounded-xl px-4 py-3 mb-6 text-sm text-red-400 animate-slide-down"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                    {error}
                </div>
            )}

            {/* Tab switchers */}
            <div className="flex gap-2 mb-6">
                {[
                    { key: "PENDING", label: "Pending Applications", count: pendingRequests.length },
                    { key: "ACTIONED", label: "Actioned History", count: actionedRequests.length }
                ].map(tab => (
                    <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                        className="px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 active:scale-95"
                        style={activeTab === tab.key
                            ? { background: "linear-gradient(135deg, #7C3AED, #6366F1)", color: "white" }
                            : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(124,58,237,0.15)", color: "#94A3B8" }}>
                        {tab.label} <span className="opacity-60 text-xs ml-1">({tab.count})</span>
                    </button>
                ))}
            </div>

            {/* Display list */}
            {displayed.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-4">🏥</div>
                    <p className="text-lg font-semibold text-slate-200">No requests found</p>
                    <p className="text-sm text-slate-500 mt-1">
                        {activeTab === "PENDING" ? "No pending hospital onboarding requests in the pipeline." : "No actioned request history found."}
                    </p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {displayed.map(req => {
                        const dateStr = new Date(req.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric"
                        });
                        return (
                            <div key={req.id} className="rounded-2xl p-6 transition-all duration-300 hover:border-violet-500/30" style={cardStyle}>
                                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                                            <h3 className="text-lg font-bold text-slate-200">{req.name}</h3>
                                            <StatusBadge status={req.status} />
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-slate-400 mt-3">
                                            <p>✉️ <span className="text-slate-300 font-medium">{req.email}</span></p>
                                            <p>📞 <span className="text-slate-300 font-medium">{req.phone}</span></p>
                                            <p>📍 <span className="text-slate-300">{req.address}, {req.city}, {req.state}, {req.country} - {req.pincode}</span></p>
                                            <p>📅 <span className="text-slate-500">Submitted: {dateStr}</span></p>
                                        </div>

                                        {req.registrationProof && (
                                            <div className="mt-3">
                                                <a href={req.registrationProof} target="_blank" rel="noreferrer"
                                                    className="text-xs inline-flex items-center gap-1.5 text-violet-400 hover:text-violet-300 font-medium bg-violet-500/5 border border-violet-500/20 rounded-lg px-2.5 py-1 transition-all">
                                                    📄 View License/Registration Proof
                                                </a>
                                            </div>
                                        )}

                                        {req.remarks && (
                                            <div className="mt-3 bg-black/30 border border-violet-500/10 rounded-xl p-3 text-xs">
                                                <p className="text-slate-500 font-bold uppercase tracking-wider mb-1">Remarks / Rejection details</p>
                                                <p className="text-slate-300">{req.remarks}</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Action buttons (only if PENDING) */}
                                    {req.status === "PENDING" && (
                                        <div className="flex items-center gap-2 flex-shrink-0 w-full md:w-auto md:flex-col md:items-end justify-end mt-2 md:mt-0">
                                            <button onClick={() => handleApprove(req.id)} disabled={actionLoading != null}
                                                className="flex-1 md:w-32 text-center text-xs font-bold px-4 py-2.5 rounded-xl text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
                                                style={{ background: "linear-gradient(135deg, #7C3AED, #6366F1)", boxShadow: "0 0 15px rgba(124, 58, 237, 0.15)" }}>
                                                {actionLoading === req.id ? "Approving..." : "✅ Approve"}
                                            </button>
                                            <button onClick={() => setRejectingId(req.id)} disabled={actionLoading != null}
                                                className="flex-1 md:w-32 text-center text-xs font-semibold px-4 py-2.5 rounded-xl text-red-400 transition-all hover:bg-red-500/10"
                                                style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                                ❌ Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Rejection Remarks Modal */}
            {rejectingId && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="rounded-2xl shadow-2xl w-full max-w-md p-6 animate-scale-up" style={modalStyle}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-white">Rejection Remarks</h2>
                            <button onClick={() => { setRejectingId(null); setRejectRemarks(""); }} className="text-slate-400 hover:text-white text-2xl leading-none">×</button>
                        </div>
                        <form onSubmit={handleRejectSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Reason for rejection *</label>
                                <textarea required rows={4} placeholder="e.g. Licensing document is expired or invalid."
                                    value={rejectRemarks} onChange={e => setRejectRemarks(e.target.value)}
                                    className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:shadow-glow-violet transition-all resize-none"
                                    style={inputStyle} />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="submit" disabled={actionLoading != null}
                                    className="flex-1 text-white font-semibold py-2.5 rounded-xl text-sm transition-all"
                                    style={{ background: "linear-gradient(135deg, #EF4444, #DC2626)" }}>
                                    {actionLoading != null ? "Submitting..." : "Submit Rejection"}
                                </button>
                                <button type="button" onClick={() => { setRejectingId(null); setRejectRemarks(""); }}
                                    className="flex-1 font-semibold py-2.5 rounded-xl text-sm transition-all text-slate-300 hover:text-white"
                                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Hospitals;
