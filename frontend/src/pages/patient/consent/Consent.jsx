import { useEffect, useState } from "react";
import { getMyConsents, grantConsent, revokeConsent, getConsentAudit } from "../../../api/referrals.api";

const STATUS_COLORS = {
    ACTIVE: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399" },
    REVOKED: { bg: "rgba(100,116,139,0.15)", border: "rgba(100,116,139,0.3)", text: "#94A3B8" },
};

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const modalStyle = { background: "#0B1739", border: "1px solid rgba(34,211,238,0.12)" };
const inputCls = "w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400/50 focus:shadow-glow-sm transition-all";
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.1)" };
const labelCls = "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

function Consent() {
    const [consents, setConsents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [alert, setAlert] = useState(null);
    const [showGrantModal, setShowGrantModal] = useState(false);
    const [auditModal, setAuditModal] = useState(null);
    const [auditLogs, setAuditLogs] = useState([]);
    const [auditLoading, setAuditLoading] = useState(false);
    const [revoking, setRevoking] = useState(null);
    const [grantForm, setGrantForm] = useState({ doctorId: "", hospitalId: "", expiryDate: "" });
    const [grantLoading, setGrantLoading] = useState(false);

    const fetchConsents = async () => {
        try { const r = await getMyConsents(); setConsents(r.data || []); }
        catch (e) { setError(e.response?.data?.message || "Failed to load consents."); }
        finally { setLoading(false); }
    };
    useEffect(() => { fetchConsents(); }, []);

    const handleRevoke = async (consentId) => {
        if (!window.confirm("Revoke this consent?")) return;
        setRevoking(consentId); setAlert(null);
        try {
            await revokeConsent(consentId);
            setConsents(prev => prev.map(c => c.id === consentId ? { ...c, status: "REVOKED" } : c));
            setAlert({ type: "success", message: "Consent revoked." });
        } catch (err) { setAlert({ type: "error", message: err.response?.data?.message || "Failed to revoke consent." }); }
        finally { setRevoking(null); }
    };

    const handleViewAudit = async (consent) => {
        setAuditModal(consent); setAuditLogs([]); setAuditLoading(true);
        try { const r = await getConsentAudit(consent.id); setAuditLogs(r.data || []); }
        catch { setAuditLogs([]); }
        finally { setAuditLoading(false); }
    };

    const handleGrantSubmit = async (e) => {
        e.preventDefault(); setGrantLoading(true); setAlert(null);
        try {
            const payload = {};
            if (grantForm.doctorId.trim()) payload.doctorId = grantForm.doctorId.trim();
            if (grantForm.hospitalId.trim()) payload.hospitalId = grantForm.hospitalId.trim();
            payload.expiryDate = grantForm.expiryDate;
            await grantConsent(payload);
            setAlert({ type: "success", message: "Consent granted successfully." });
            setShowGrantModal(false); setGrantForm({ doctorId: "", hospitalId: "", expiryDate: "" });
            await fetchConsents();
        } catch (err) { setAlert({ type: "error", message: err.response?.data?.message || "Failed to grant consent." }); }
        finally { setGrantLoading(false); }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    const minDate = new Date(); minDate.setDate(minDate.getDate() + 1);
    const minDateStr = minDate.toISOString().split("T")[0];

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-black text-white">Consent Management</h1>
                    <p className="text-slate-400 mt-1">Control who has access to your medical records</p>
                </div>
                <button onClick={() => setShowGrantModal(true)}
                    className="flex items-center gap-2 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-all"
                    style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                    + Grant Access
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

            {consents.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">🔒</div>
                    <p className="text-lg font-semibold text-slate-200">No consents granted yet</p>
                    <p className="text-sm mt-1 text-slate-500">Click "Grant Access" to share your data with a doctor or hospital.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {consents.map(consent => {
                        const sc = STATUS_COLORS[consent.status] || STATUS_COLORS.REVOKED;
                        const grantedTo = consent.doctor ? `Dr. ${consent.doctor?.user?.fullName || "Doctor"}` : consent.hospital?.name || "Unknown";
                        return (
                            <div key={consent.id} className="rounded-2xl p-5" style={cardStyle}>
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <p className="font-bold text-slate-200">{grantedTo}</p>
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold" style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>{consent.status}</span>
                                        </div>
                                        <p className="text-xs text-slate-500">Granted: {new Date(consent.grantDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                                        <p className="text-xs text-slate-500">Expires: {new Date(consent.expiryDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <button onClick={() => handleViewAudit(consent)}
                                            className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors text-teal-400 hover:text-teal-300"
                                            style={{ background: "rgba(45,212,191,0.08)", border: "1px solid rgba(45,212,191,0.2)" }}>
                                            📋 Audit Trail
                                        </button>
                                        {consent.status === "ACTIVE" && (
                                            <button onClick={() => handleRevoke(consent.id)} disabled={revoking === consent.id}
                                                className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors text-red-400 hover:text-red-300 disabled:opacity-50"
                                                style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                                {revoking === consent.id ? "Revoking..." : "🚫 Revoke"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Grant Modal */}
            {showGrantModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
                    <div className="rounded-2xl shadow-2xl w-full max-w-md p-6" style={modalStyle}>
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-xl font-bold text-white">Grant Access</h2>
                            <button onClick={() => setShowGrantModal(false)} className="text-slate-400 hover:text-white text-2xl leading-none">×</button>
                        </div>
                        <form onSubmit={handleGrantSubmit} className="space-y-4">
                            <p className="text-xs text-yellow-400 px-3 py-2 rounded-lg" style={{ background: "rgba(234,179,8,0.1)", border: "1px solid rgba(234,179,8,0.2)" }}>
                                ⚠️ Provide either Doctor ID <em>or</em> Hospital ID — not both.
                            </p>
                            <div>
                                <label className={labelCls}>Doctor ID</label>
                                <input type="text" name="doctorId" value={grantForm.doctorId} onChange={e => setGrantForm(p => ({ ...p, [e.target.name]: e.target.value }))}
                                    placeholder="Doctor's UUID" className={inputCls} style={inputStyle} />
                            </div>
                            <div className="text-center text-xs text-slate-600 font-semibold">— OR —</div>
                            <div>
                                <label className={labelCls}>Hospital ID</label>
                                <input type="text" name="hospitalId" value={grantForm.hospitalId} onChange={e => setGrantForm(p => ({ ...p, [e.target.name]: e.target.value }))}
                                    placeholder="Hospital's UUID" className={inputCls} style={inputStyle} />
                            </div>
                            <div>
                                <label className={labelCls}>Expiry Date <span className="text-red-500">*</span></label>
                                <input type="date" name="expiryDate" value={grantForm.expiryDate} onChange={e => setGrantForm(p => ({ ...p, [e.target.name]: e.target.value }))}
                                    min={minDateStr} required className={inputCls} style={inputStyle} />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowGrantModal(false)}
                                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white transition-colors"
                                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                                    Cancel
                                </button>
                                <button type="submit" disabled={grantLoading}
                                    className="flex-1 py-2.5 text-white rounded-xl text-sm font-semibold disabled:opacity-60 transition-all"
                                    style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                                    {grantLoading ? "Granting..." : "Grant Access"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Audit Modal */}
            {auditModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
                    <div className="rounded-2xl shadow-2xl w-full max-w-md p-6 max-h-[80vh] flex flex-col" style={modalStyle}>
                        <div className="flex items-center justify-between mb-4 flex-shrink-0">
                            <h2 className="text-xl font-bold text-white">Audit Trail</h2>
                            <button onClick={() => setAuditModal(null)} className="text-slate-400 hover:text-white text-2xl leading-none">×</button>
                        </div>
                        <div className="overflow-y-auto flex-1">
                            {auditLoading ? (
                                <div className="flex items-center justify-center py-8">
                                    <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                                </div>
                            ) : auditLogs.length === 0 ? (
                                <p className="text-sm text-slate-500 text-center py-8">No audit events yet.</p>
                            ) : (
                                <div className="space-y-3">
                                    {auditLogs.map(log => (
                                        <div key={log.id} className="flex items-start gap-3 p-3 rounded-xl"
                                            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(34,211,238,0.06)" }}>
                                            <div className="w-2 h-2 rounded-full bg-teal-400 mt-1.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-sm font-semibold text-slate-200">{log.action.replace("_", " ")}</p>
                                                {log.actor && <p className="text-xs text-slate-500">by {log.actor.fullName} ({log.actor.role})</p>}
                                                <p className="text-xs text-slate-600">{new Date(log.createdAt).toLocaleString("en-IN")}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Consent;
