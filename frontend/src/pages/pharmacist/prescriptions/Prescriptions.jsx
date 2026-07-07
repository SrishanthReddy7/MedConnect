import { useEffect, useState } from "react";
import { getPharmacyPrescriptions, updatePrescriptionStatus } from "../../../api/pharmacist.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const FILTERS = ["ALL", "PENDING", "PROCESSING", "FULFILLED", "CANCELLED"];

const STATUS_CHIP = {
    PENDING: { bg: "rgba(234,179,8,0.12)", border: "rgba(234,179,8,0.3)", text: "#FCD34D" },
    PROCESSING: { bg: "rgba(34,211,238,0.12)", border: "rgba(34,211,238,0.25)", text: "#22D3EE" },
    FULFILLED: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399" },
    CANCELLED: { bg: "rgba(100,116,139,0.15)", border: "rgba(100,116,139,0.3)", text: "#94A3B8" },
};

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const expandStyle = { background: "rgba(4,10,28,0.7)", borderTop: "1px solid rgba(34,211,238,0.06)" };
const itemStyle = { background: "rgba(8,16,40,0.7)", border: "1px solid rgba(255,255,255,0.04)" };

const fmtDate = iso => iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

function Prescriptions() {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [alert, setAlert] = useState(null);
    const [expandedId, setExpandedId] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);
    const [activeFilter, setActiveFilter] = useState("ALL");

    const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 4000); };

    const fetchData = async () => {
        try { const r = await getPharmacyPrescriptions(); setPrescriptions(r.data || []); }
        catch (err) { setError(err.response?.data?.message || "Failed to load prescriptions."); }
        finally { setLoading(false); }
    };
    useEffect(() => { fetchData(); }, []);

    const handleStatusUpdate = async (prescriptionId, newStatus) => {
        setUpdatingId(prescriptionId); setAlert(null);
        try {
            await updatePrescriptionStatus(prescriptionId, newStatus);
            setPrescriptions(prev => prev.map(p => p.id === prescriptionId ? { ...p, status: newStatus } : p));
            showAlert("success", `Status updated to ${newStatus}.`);
        } catch (err) { showAlert("error", err.response?.data?.message || "Failed to update status."); }
        finally { setUpdatingId(null); }
    };

    if (loading) return <LoadingSpinner message="Loading prescriptions..." />;

    const filtered = activeFilter === "ALL" ? prescriptions : prescriptions.filter(p => p.status === activeFilter);

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">Prescriptions</h1>
                <p className="text-slate-400 mt-1">Manage and fulfil patient prescriptions</p>
            </div>

            {error && <div className="rounded-xl px-4 py-3 mb-4 text-sm text-red-400" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{error}</div>}

            {alert && (
                <div className="flex items-center justify-between rounded-xl px-4 py-3 mb-4 text-sm font-medium"
                    style={alert.type === "success"
                        ? { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34D399" }
                        : { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171" }}>
                    <span>{alert.message}</span>
                    <button onClick={() => setAlert(null)} className="ml-4 text-lg leading-none opacity-60 hover:opacity-100">×</button>
                </div>
            )}

            {/* Filter tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
                {FILTERS.map(tab => {
                    const count = tab === "ALL" ? prescriptions.length : prescriptions.filter(p => p.status === tab).length;
                    return (
                        <button key={tab} onClick={() => setActiveFilter(tab)}
                            className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
                            style={activeFilter === tab
                                ? { background: "linear-gradient(135deg,#065F46,#059669)", color: "white" }
                                : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(16,185,129,0.15)", color: "#94A3B8" }}>
                            {tab} <span className="opacity-60 text-xs ml-1">({count})</span>
                        </button>
                    );
                })}
            </div>

            {/* List */}
            {filtered.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">💊</div>
                    <p className="text-lg font-semibold text-slate-200">No prescriptions found</p>
                    <p className="text-sm mt-1 text-slate-500">{activeFilter !== "ALL" ? `No ${activeFilter.toLowerCase()} prescriptions` : "No prescriptions have been issued yet"}</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filtered.map(pres => {
                        const isExpanded = expandedId === pres.id;
                        const items = pres.items || [];
                        const doctorName = pres.doctor?.user?.fullName || "—";
                        const patientName = pres.patient?.user?.fullName || "—";
                        const sc = STATUS_CHIP[pres.status] || STATUS_CHIP.CANCELLED;
                        const isUpdating = updatingId === pres.id;

                        return (
                            <div key={pres.id} className="rounded-2xl overflow-hidden hover:border-emerald-400/20 transition-all" style={cardStyle}>
                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-4">
                                        {/* Left */}
                                        <div className="flex items-start gap-3 flex-1 min-w-0">
                                            <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 text-emerald-300"
                                                style={{ background: "rgba(16,185,129,0.15)" }}>
                                                {patientName.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <p className="font-bold text-slate-200">{patientName}</p>
                                                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                                                        style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>{pres.status}</span>
                                                </div>
                                                <p className="text-xs text-emerald-400 font-medium mt-0.5">Prescribed by Dr. {doctorName}</p>
                                                <div className="flex flex-wrap gap-3 mt-1 text-xs text-slate-500">
                                                    <span>📅 {fmtDate(pres.issuedAt)}</span>
                                                    <span>💊 {items.length} medicine{items.length !== 1 ? "s" : ""}</span>
                                                </div>
                                                {pres.notes && <p className="text-xs text-slate-500 mt-1 italic">📝 {pres.notes}</p>}
                                            </div>
                                        </div>
                                        {items.length > 0 && (
                                            <button onClick={() => setExpandedId(isExpanded ? null : pres.id)}
                                                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold transition-colors flex-shrink-0">
                                                {isExpanded ? "Hide ▲" : "View medicines ▼"}
                                            </button>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    {pres.status !== "FULFILLED" && pres.status !== "CANCELLED" && (
                                        <div className="flex flex-wrap gap-2 mt-4 pt-4" style={{ borderTop: "1px solid rgba(34,211,238,0.06)" }}>
                                            {pres.status === "PENDING" && (
                                                <button onClick={() => handleStatusUpdate(pres.id, "PROCESSING")} disabled={isUpdating}
                                                    className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all disabled:opacity-50 text-cyan-400"
                                                    style={{ background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.2)" }}>
                                                    {isUpdating ? "Updating..." : "🔄 Mark Processing"}
                                                </button>
                                            )}
                                            {pres.status === "PROCESSING" && (
                                                <button onClick={() => handleStatusUpdate(pres.id, "FULFILLED")} disabled={isUpdating}
                                                    className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all disabled:opacity-50 text-emerald-400"
                                                    style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)" }}>
                                                    {isUpdating ? "Updating..." : "✅ Mark Fulfilled"}
                                                </button>
                                            )}
                                            <button onClick={() => handleStatusUpdate(pres.id, "CANCELLED")} disabled={isUpdating}
                                                className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all disabled:opacity-50 text-red-400"
                                                style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                                {isUpdating ? "Updating..." : "✕ Cancel"}
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Expanded Medicine List */}
                                {isExpanded && items.length > 0 && (
                                    <div className="px-5 py-4" style={expandStyle}>
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Medicines</p>
                                        <div className="grid gap-2">
                                            {items.map(item => (
                                                <div key={item.id} className="rounded-xl p-3" style={itemStyle}>
                                                    <p className="font-semibold text-slate-200 text-sm mb-1.5">💊 {item.medicineName}</p>
                                                    <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs text-slate-500">
                                                        {item.dosage && <span><span className="font-semibold text-slate-400">Dosage: </span>{item.dosage}</span>}
                                                        {item.frequency && <span><span className="font-semibold text-slate-400">Frequency: </span>{item.frequency}</span>}
                                                        {item.duration && <span><span className="font-semibold text-slate-400">Duration: </span>{item.duration}</span>}
                                                        {item.quantity && <span><span className="font-semibold text-slate-400">Qty: </span>{item.quantity}</span>}
                                                    </div>
                                                    {item.instructions && <p className="text-xs text-slate-500 mt-1 italic">📝 {item.instructions}</p>}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Prescriptions;
