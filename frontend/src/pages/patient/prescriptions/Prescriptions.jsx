import { useEffect, useState } from "react";
import { getMyPrescriptions } from "../../../api/patient.api";
import StatusBadge from "../../../components/patient/StatusBadge";
import EmptyState from "../../../components/patient/EmptyState";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

function Prescriptions() {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [expandedId, setExpandedId] = useState(null);

    useEffect(() => {
        getMyPrescriptions()
            .then(r => setPrescriptions(r.data || []))
            .catch(e => setError(e.response?.data?.message || "Failed to load prescriptions."))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <LoadingSpinner message="Loading prescriptions..." />;

    const toggleExpand = (id) => setExpandedId(prev => prev === id ? null : id);

    const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
    const expandedStyle = { background: "rgba(255,255,255,0.03)", borderTop: "1px solid rgba(34,211,238,0.08)" };

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">Prescriptions</h1>
                <p className="text-slate-400 mt-1">Medicines prescribed by your doctors</p>
            </div>

            {error && (
                <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-400"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                    {error}
                </div>
            )}

            {prescriptions.length === 0 ? (
                <EmptyState icon="💊" title="No prescriptions found" subtitle="Your prescriptions will appear here once a doctor issues one" />
            ) : (
                <div className="grid gap-4">
                    {prescriptions.map(pres => {
                        const doctorName = pres.doctor?.user?.fullName || "—";
                        const isExpanded = expandedId === pres.id;
                        const items = pres.items || [];
                        return (
                            <div key={pres.id} className="rounded-2xl overflow-hidden" style={cardStyle}>
                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <p className="font-semibold text-slate-200">Dr. {doctorName}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {pres.issuedAt ? new Date(pres.issuedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "—"}
                                            </p>
                                            {pres.notes && <p className="text-sm text-slate-400 mt-1">{pres.notes}</p>}
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <StatusBadge status={pres.status} />
                                            {items.length > 0 && (
                                                <button onClick={() => toggleExpand(pres.id)}
                                                    className="text-xs text-teal-400 hover:text-teal-300 font-semibold transition-colors">
                                                    {isExpanded ? "Hide medicines ▲" : `View ${items.length} medicine${items.length !== 1 ? "s" : ""} ▼`}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {isExpanded && items.length > 0 && (
                                    <div className="px-5 py-4" style={expandedStyle}>
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Medicines</p>
                                        <div className="space-y-3">
                                            {items.map(item => (
                                                <div key={item.id} className="rounded-xl p-4"
                                                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(34,211,238,0.06)" }}>
                                                    <p className="font-semibold text-slate-200 mb-2">💊 {item.medicineName}</p>
                                                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-500">
                                                        {item.dosage && <span><span className="text-slate-400 font-medium">Dosage:</span> {item.dosage}</span>}
                                                        {item.frequency && <span><span className="text-slate-400 font-medium">Frequency:</span> {item.frequency}</span>}
                                                        {item.duration && <span><span className="text-slate-400 font-medium">Duration:</span> {item.duration}</span>}
                                                        {item.quantity && <span><span className="text-slate-400 font-medium">Qty:</span> {item.quantity}</span>}
                                                    </div>
                                                    {item.instructions && <p className="text-xs text-slate-500 mt-2 italic">📝 {item.instructions}</p>}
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
