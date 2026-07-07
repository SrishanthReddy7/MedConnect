import { useEffect, useState } from "react";
import { getMyPatientProfile, getMyMedicalRecords } from "../../../api/patient.api";
import EmptyState from "../../../components/patient/EmptyState";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const modalStyle = { background: "#0B1739", border: "1px solid rgba(34,211,238,0.12)" };

function DetailRow({ label, value }) {
    if (!value) return null;
    return (
        <div className="pb-4" style={{ borderBottom: "1px solid rgba(34,211,238,0.06)" }}>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</p>
            <p className="text-slate-200 leading-relaxed text-sm">{value}</p>
        </div>
    );
}

function RecordDetail({ record, onClose }) {
    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" style={modalStyle}>
                <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                    <h2 className="text-xl font-bold text-white">Medical Record</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none transition-colors">×</button>
                </div>
                <div className="p-6 space-y-4">
                    <DetailRow label="Doctor" value={`Dr. ${record.doctor?.user?.fullName || "—"}`} />
                    <DetailRow label="Date" value={new Date(record.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} />
                    <DetailRow label="Diagnosis" value={record.diagnosis} />
                    <DetailRow label="Visit Summary" value={record.visitSummary} />
                    <DetailRow label="Treatment Plan" value={record.treatmentPlan} />
                    <DetailRow label="Follow-up Notes" value={record.followUpNotes} />
                </div>
            </div>
        </div>
    );
}

function MedicalRecords() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [expandedRecord, setExpandedRecord] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const profileRes = await getMyPatientProfile();
                const patientId = profileRes.data?.id;
                if (!patientId) throw new Error("Patient not found.");
                const recRes = await getMyMedicalRecords(patientId);
                setRecords(recRes.data || []);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load medical records.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <LoadingSpinner message="Loading records..." />;

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">Medical Records</h1>
                <p className="text-slate-400 mt-1">Your complete medical history</p>
            </div>

            {error && (
                <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-400"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                    {error}
                </div>
            )}

            {records.length === 0 ? (
                <EmptyState icon="📋" title="No medical records yet" subtitle="Your medical records will appear here after a doctor visit" />
            ) : (
                <div className="grid gap-4">
                    {records.map(rec => (
                        <div key={rec.id} className="rounded-2xl p-5 hover:border-cyan-400/20 transition-all" style={cardStyle}>
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                                        {new Date(rec.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                    </span>
                                    <h3 className="font-bold text-slate-200 text-base mt-1">{rec.diagnosis || "No diagnosis"}</h3>
                                    <p className="text-xs text-teal-400 mt-0.5 font-medium">Dr. {rec.doctor?.user?.fullName || "—"}</p>
                                    {rec.visitSummary && <p className="text-slate-500 text-sm mt-2 line-clamp-2">{rec.visitSummary}</p>}
                                    {rec.treatmentPlan && <p className="text-slate-600 text-xs mt-1 line-clamp-1">Treatment: {rec.treatmentPlan}</p>}
                                </div>
                                <button onClick={() => setExpandedRecord(rec)}
                                    className="flex-shrink-0 px-3 py-1.5 text-xs font-semibold text-teal-400 hover:text-teal-300 transition-colors rounded-lg"
                                    style={{ background: "rgba(45,212,191,0.08)", border: "1px solid rgba(45,212,191,0.2)" }}>
                                    View Details
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {expandedRecord && <RecordDetail record={expandedRecord} onClose={() => setExpandedRecord(null)} />}
        </div>
    );
}

export default MedicalRecords;
