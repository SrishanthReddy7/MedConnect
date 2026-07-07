import { useEffect, useState } from "react";
import { getDoctorAppointments } from "../../../api/appointment.api";
import { createVital } from "../../../api/vital.api";
import { createMedicalRecord, getPatientRecords } from "../../../api/medicalRecord.api";
import { createPrescription } from "../../../api/prescription.api";
import { createLabOrder } from "../../../api/labOrder.api";
import { getPatientLabReports } from "../../../api/labTech.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";


const modalStyle = { background: "#0B1739", border: "1px solid rgba(34,211,238,0.12)" };
const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const inputCls = "w-full rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none transition-all";
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.08)" };
const selectStyle = { background: "#081028", border: "1px solid rgba(255,255,255,0.08)" };
const labelCls = "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

// ── Modal Shell ──────────────────────────────────────────────────

function ModalShell({ title, subtitle, onClose, children }) {
    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" style={modalStyle}>
                <div className="flex items-center justify-between px-6 py-5 flex-shrink-0" style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                    <div>
                        <h2 className="text-xl font-bold text-white">{title}</h2>
                        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none transition-colors">×</button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
}

function FormError({ msg }) {
    if (!msg) return null;
    return <div className="rounded-lg px-4 py-3 text-sm text-red-400 mb-4" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{msg}</div>;
}

function SubmitCancel({ saving, submitLabel, onCancel }) {
    return (
        <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving}
                className="flex-1 text-white font-semibold py-2.5 rounded-lg transition-all disabled:opacity-50"
                style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                {saving ? "Saving..." : submitLabel}
            </button>
            <button type="button" onClick={onCancel}
                className="flex-1 font-semibold py-2.5 rounded-lg transition-all text-slate-300 hover:text-white"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                Cancel
            </button>
        </div>
    );
}

// ── Vitals Modal ─────────────────────────────────────────────────

function VitalsModal({ patient, onClose, onSuccess }) {
    const [form, setForm] = useState({ bloodPressure: "", pulse: "", temperature: "", spo2: "", weight: "", height: "" });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleChange = e => { setForm({ ...form, [e.target.name]: e.target.value }); setError(""); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError("");
        if (form.pulse && Number(form.pulse) <= 0) return setError("Pulse must be greater than 0.");
        if (form.weight && Number(form.weight) <= 0) return setError("Weight must be greater than 0.");
        if (form.height && Number(form.height) <= 0) return setError("Height must be greater than 0.");
        if (form.temperature && (Number(form.temperature) < 30 || Number(form.temperature) > 45))
            return setError("Temperature must be between 30°C and 45°C.");
        setSaving(true);
        try {
            await createVital({
                patientId: patient.id,
                bloodPressure: form.bloodPressure || undefined,
                pulse: form.pulse ? Number(form.pulse) : undefined,
                temperature: form.temperature ? Number(form.temperature) : undefined,
                weight: form.weight ? Number(form.weight) : undefined,
                height: form.height ? Number(form.height) : undefined,
                spo2: form.spo2 ? Number(form.spo2) : undefined,
            });
            onSuccess("Vitals added successfully"); onClose();
        } catch (err) { setError(err.response?.data?.message || "Failed to add vitals."); }
        finally { setSaving(false); }
    };

    const fields = [
        { name: "bloodPressure", label: "Blood Pressure", placeholder: "e.g. 120/80", type: "text" },
        { name: "pulse", label: "Pulse (bpm)", placeholder: "e.g. 72", type: "number", min: "1" },
        { name: "temperature", label: "Temperature (°C)", placeholder: "e.g. 37.0", type: "number", step: "0.1" },
        { name: "spo2", label: "SpO2 (%)", placeholder: "e.g. 98", type: "number", min: "0", max: "100" },
        { name: "weight", label: "Weight (kg)", placeholder: "e.g. 70", type: "number", step: "0.1", min: "0.1" },
        { name: "height", label: "Height (cm)", placeholder: "e.g. 175", type: "number", step: "0.1", min: "0.1" },
    ];

    return (
        <ModalShell title={`Add Vitals`} subtitle={patient.user?.fullName} onClose={onClose}>
            <FormError msg={error} />
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    {fields.map(f => (
                        <div key={f.name}>
                            <label className={labelCls}>{f.label}</label>
                            <input name={f.name} value={form[f.name]} onChange={handleChange}
                                type={f.type || "text"} placeholder={f.placeholder}
                                min={f.min} max={f.max} step={f.step}
                                className={inputCls} style={inputStyle} />
                        </div>
                    ))}
                </div>
                <SubmitCancel saving={saving} submitLabel="Add Vitals" onCancel={onClose} />
            </form>
        </ModalShell>
    );
}

// ── Medical Record Modal ──────────────────────────────────────────

function MedicalRecordModal({ patient, patientAppointments, onClose, onSuccess }) {
    const [form, setForm] = useState({ appointmentId: "", visitSummary: "", diagnosis: "", treatmentPlan: "", followUpNotes: "" });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const handleChange = e => { setForm({ ...form, [e.target.name]: e.target.value }); setError(""); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError("");
        if (!form.appointmentId) return setError("Please select an appointment.");
        if (!form.visitSummary.trim()) return setError("Visit summary is required.");
        if (!form.diagnosis.trim()) return setError("Diagnosis is required.");
        setSaving(true);
        try {
            await createMedicalRecord({
                appointmentId: form.appointmentId, patientId: patient.id,
                visitSummary: form.visitSummary, diagnosis: form.diagnosis,
                treatmentPlan: form.treatmentPlan || undefined,
                followUpNotes: form.followUpNotes || undefined,
            });
            onSuccess("Medical record created successfully"); onClose();
        } catch (err) { setError(err.response?.data?.message || "Failed to create medical record."); }
        finally { setSaving(false); }
    };

    return (
        <ModalShell title="Medical Record" subtitle={patient.user?.fullName} onClose={onClose}>
            <FormError msg={error} />
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className={labelCls}>Appointment <span className="text-red-500">*</span></label>
                    <select name="appointmentId" value={form.appointmentId} onChange={handleChange} required
                        className={inputCls} style={selectStyle}>
                        <option value="" style={{ background: "#081028" }}>Select appointment...</option>
                        {patientAppointments.map(apt => (
                            <option key={apt.id} value={apt.id} style={{ background: "#081028" }}>
                                {apt.slot?.startTime ? new Date(apt.slot.startTime).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : apt.id.slice(0, 8)} — {apt.status}
                            </option>
                        ))}
                    </select>
                    {patientAppointments.length === 0 && <p className="text-xs text-yellow-400 mt-1">No appointments found for this patient.</p>}
                </div>
                <div>
                    <label className={labelCls}>Visit Summary <span className="text-red-500">*</span></label>
                    <textarea name="visitSummary" value={form.visitSummary} onChange={handleChange} rows={3}
                        placeholder="Brief summary of the visit..." required className={`${inputCls} resize-none`} style={inputStyle} />
                </div>
                <div>
                    <label className={labelCls}>Diagnosis <span className="text-red-500">*</span></label>
                    <input name="diagnosis" value={form.diagnosis} onChange={handleChange} required
                        placeholder="e.g. Hypertension Stage 2" className={inputCls} style={inputStyle} />
                </div>
                <div>
                    <label className={labelCls}>Treatment Plan</label>
                    <textarea name="treatmentPlan" value={form.treatmentPlan} onChange={handleChange} rows={2}
                        placeholder="Recommended treatment steps..." className={`${inputCls} resize-none`} style={inputStyle} />
                </div>
                <div>
                    <label className={labelCls}>Follow-up Notes</label>
                    <textarea name="followUpNotes" value={form.followUpNotes} onChange={handleChange} rows={2}
                        placeholder="Follow-up instructions or observations..." className={`${inputCls} resize-none`} style={inputStyle} />
                </div>
                <SubmitCancel saving={saving} submitLabel="Create Record" onCancel={onClose} />
            </form>
        </ModalShell>
    );
}

// ── Prescription Modal ────────────────────────────────────────────

function PrescriptionModal({ patient, onClose, onSuccess }) {
    const [records, setRecords] = useState([]);
    const [recordsLoading, setRecordsLoading] = useState(true);
    const [form, setForm] = useState({ medicalRecordId: "", medicineName: "", dosage: "", frequency: "", duration: "", quantity: "1", instructions: "", notes: "" });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        getPatientRecords(patient.id)
            .then(r => setRecords(r.data || []))
            .catch(e => setError(e.response?.data?.message || "Failed to load medical records."))
            .finally(() => setRecordsLoading(false));
    }, [patient.id]);

    const handleChange = e => { setForm({ ...form, [e.target.name]: e.target.value }); setError(""); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError("");
        if (!form.medicalRecordId) return setError("Please select a medical record.");
        if (!form.medicineName.trim()) return setError("Medicine name is required.");
        if (!form.dosage.trim()) return setError("Dosage is required.");
        setSaving(true);
        try {
            await createPrescription({
                medicalRecordId: form.medicalRecordId, patientId: patient.id,
                notes: form.notes || undefined,
                items: [{ medicineName: form.medicineName, dosage: form.dosage, frequency: form.frequency || undefined, duration: form.duration || undefined, quantity: Number(form.quantity) || 1, instructions: form.instructions || undefined }],
            });
            onSuccess("Prescription created successfully"); onClose();
        } catch (err) { setError(err.response?.data?.message || "Failed to create prescription."); }
        finally { setSaving(false); }
    };

    if (recordsLoading) return (
        <ModalShell title="Prescription" subtitle={patient.user?.fullName} onClose={onClose}>
            <div className="flex items-center justify-center py-10 text-slate-400">
                <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mr-3" />
                Loading medical records...
            </div>
        </ModalShell>
    );

    if (records.length === 0) return (
        <ModalShell title="Prescription" subtitle={patient.user?.fullName} onClose={onClose}>
            <div className="text-center py-10">
                <div className="text-5xl mb-3">📋</div>
                <p className="text-slate-200 font-semibold mb-1">No Medical Records Found</p>
                <p className="text-slate-500 text-sm">Create a medical record before adding a prescription.</p>
                <button onClick={onClose} className="mt-5 px-5 py-2 rounded-lg text-sm font-semibold transition-colors text-slate-300 hover:text-white"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>Close</button>
            </div>
        </ModalShell>
    );

    return (
        <ModalShell title="Prescription" subtitle={patient.user?.fullName} onClose={onClose}>
            <FormError msg={error} />
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className={labelCls}>Medical Record <span className="text-red-500">*</span></label>
                    <select name="medicalRecordId" value={form.medicalRecordId} onChange={handleChange} required className={inputCls} style={selectStyle}>
                        <option value="" style={{ background: "#081028" }}>Select medical record...</option>
                        {records.map(rec => (
                            <option key={rec.id} value={rec.id} style={{ background: "#081028" }}>
                                {new Date(rec.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} — {rec.diagnosis}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className={labelCls}>Medicine Name <span className="text-red-500">*</span></label>
                    <input name="medicineName" value={form.medicineName} onChange={handleChange} required
                        placeholder="e.g. Paracetamol 500mg" className={inputCls} style={inputStyle} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelCls}>Dosage <span className="text-red-500">*</span></label>
                        <input name="dosage" value={form.dosage} onChange={handleChange} required placeholder="e.g. 1 tablet" className={inputCls} style={inputStyle} />
                    </div>
                    <div>
                        <label className={labelCls}>Quantity</label>
                        <input type="number" name="quantity" value={form.quantity} onChange={handleChange} min="1" className={inputCls} style={inputStyle} />
                    </div>
                    <div>
                        <label className={labelCls}>Frequency</label>
                        <input name="frequency" value={form.frequency} onChange={handleChange} placeholder="e.g. Twice daily" className={inputCls} style={inputStyle} />
                    </div>
                    <div>
                        <label className={labelCls}>Duration</label>
                        <input name="duration" value={form.duration} onChange={handleChange} placeholder="e.g. 7 days" className={inputCls} style={inputStyle} />
                    </div>
                </div>
                <div>
                    <label className={labelCls}>Instructions</label>
                    <input name="instructions" value={form.instructions} onChange={handleChange} placeholder="e.g. Take after meals" className={inputCls} style={inputStyle} />
                </div>
                <div>
                    <label className={labelCls}>Prescription Notes</label>
                    <textarea name="notes" value={form.notes} onChange={handleChange} rows={2}
                        placeholder="Additional notes for pharmacist..." className={`${inputCls} resize-none`} style={inputStyle} />
                </div>
                <SubmitCancel saving={saving} submitLabel="Create Prescription" onCancel={onClose} />
            </form>
        </ModalShell>
    );
}

// ── Lab Order Modal ───────────────────────────────────────────────

function LabOrderModal({ patient, onClose, onSuccess }) {
    const [records, setRecords] = useState([]);
    const [recordsLoading, setRecordsLoading] = useState(true);
    const [form, setForm] = useState({ medicalRecordId: "", testName: "", instructions: "", scheduledAt: "" });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        getPatientRecords(patient.id)
            .then(r => setRecords(r.data || []))
            .catch(e => setError(e.response?.data?.message || "Failed to load medical records."))
            .finally(() => setRecordsLoading(false));
    }, [patient.id]);

    const handleChange = e => { setForm({ ...form, [e.target.name]: e.target.value }); setError(""); };

    const handleSubmit = async (e) => {
        e.preventDefault(); setError("");
        if (!form.medicalRecordId) return setError("Please select a medical record.");
        if (!form.testName.trim()) return setError("Test name is required.");
        if (!form.scheduledAt) return setError("Scheduled date/time is required.");
        const scheduledDate = new Date(form.scheduledAt);
        if (scheduledDate <= new Date()) return setError("Scheduled date must be a future date and time.");
        setSaving(true);
        try {
            await createLabOrder({ medicalRecordId: form.medicalRecordId, patientId: patient.id, testName: form.testName, instructions: form.instructions || undefined, scheduledAt: scheduledDate.toISOString() });
            onSuccess("Lab order created successfully"); onClose();
        } catch (err) { setError(err.response?.data?.message || "Failed to create lab order."); }
        finally { setSaving(false); }
    };

    if (recordsLoading) return (
        <ModalShell title="Lab Order" subtitle={patient.user?.fullName} onClose={onClose}>
            <div className="flex items-center justify-center py-10 text-slate-400">
                <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mr-3" />
                Loading medical records...
            </div>
        </ModalShell>
    );

    if (records.length === 0) return (
        <ModalShell title="Lab Order" subtitle={patient.user?.fullName} onClose={onClose}>
            <div className="text-center py-10">
                <div className="text-5xl mb-3">🧪</div>
                <p className="text-slate-200 font-semibold mb-1">No Medical Records Found</p>
                <p className="text-slate-500 text-sm">Create a medical record before ordering a lab test.</p>
                <button onClick={onClose} className="mt-5 px-5 py-2 rounded-lg text-sm font-semibold text-slate-300 hover:text-white transition-colors"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>Close</button>
            </div>
        </ModalShell>
    );

    return (
        <ModalShell title="Lab Order" subtitle={patient.user?.fullName} onClose={onClose}>
            <FormError msg={error} />
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className={labelCls}>Medical Record <span className="text-red-500">*</span></label>
                    <select name="medicalRecordId" value={form.medicalRecordId} onChange={handleChange} required className={inputCls} style={selectStyle}>
                        <option value="" style={{ background: "#081028" }}>Select medical record...</option>
                        {records.map(rec => (
                            <option key={rec.id} value={rec.id} style={{ background: "#081028" }}>
                                {new Date(rec.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} — {rec.diagnosis}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className={labelCls}>Test Name <span className="text-red-500">*</span></label>
                    <input name="testName" value={form.testName} onChange={handleChange} required
                        placeholder="e.g. Complete Blood Count (CBC)" className={inputCls} style={inputStyle} />
                </div>
                <div>
                    <label className={labelCls}>Scheduled Date & Time <span className="text-red-500">*</span></label>
                    <input type="datetime-local" name="scheduledAt" value={form.scheduledAt} onChange={handleChange} required className={inputCls} style={inputStyle} />
                    <p className="text-xs text-slate-600 mt-1">Must be a future date and time.</p>
                </div>
                <div>
                    <label className={labelCls}>Instructions</label>
                    <textarea name="instructions" value={form.instructions} onChange={handleChange} rows={2}
                        placeholder="Any special instructions for the lab..." className={`${inputCls} resize-none`} style={inputStyle} />
                </div>
                <SubmitCancel saving={saving} submitLabel="Order Lab Test" onCancel={onClose} />
            </form>
        </ModalShell>
    );
}

// ── Action buttons config ─────────────────────────────────────────

const ACTION_BTNS = [
    { type: "vitals", label: "💉 Add Vitals", color: "45,212,191" },
    { type: "record", label: "📋 Medical Record", color: "34,211,238" },
    { type: "prescription", label: "💊 Prescription", color: "168,85,247" },
    { type: "lab", label: "🧪 Lab Order", color: "249,115,22" },
    { type: "reports", label: "📋 Lab Reports", color: "124,58,237" },
];


// ── Main Patients Component ───────────────────────────────────────

function Patients() {
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pageAlert, setPageAlert] = useState(null);
    const [activeModal, setActiveModal] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await getDoctorAppointments();
                const appts = response.data || [];
                setAppointments(appts);

                const patientMap = new Map();
                appts.forEach(appt => {
                    if (!appt.patient) return;
                    const existing = patientMap.get(appt.patient.id);
                    if (!existing) {
                        patientMap.set(appt.patient.id, { ...appt.patient, appointmentCount: 1, lastVisit: appt.slot?.startTime || null });
                    } else {
                        existing.appointmentCount++;
                        if (appt.slot?.startTime && (!existing.lastVisit || new Date(appt.slot.startTime) > new Date(existing.lastVisit)))
                            existing.lastVisit = appt.slot.startTime;
                    }
                });
                setPatients(Array.from(patientMap.values()));
            } catch (err) {
                setPageAlert({ type: "error", message: err.response?.data?.message || "Failed to load patients." });
            } finally { setLoading(false); }
        };
        fetchData();
    }, []);

    const openModal = (type, patient) => {
        const patientAppointments = appointments.filter(a => a.patient?.id === patient.id);
        setActiveModal({ type, patient, patientAppointments });
    };
    const closeModal = () => setActiveModal(null);
    const handleSuccess = msg => setPageAlert({ type: "success", message: msg });

    if (loading) return <LoadingSpinner message="Loading patients..." />;

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">My Patients</h1>
                <p className="text-slate-400 mt-1">Manage clinical records for your patients</p>
            </div>

            {pageAlert && (
                <div className="flex items-center justify-between rounded-xl px-4 py-3 mb-5 text-sm font-medium"
                    style={pageAlert.type === "success"
                        ? { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34D399" }
                        : { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171" }}>
                    <span>{pageAlert.message}</span>
                    <button onClick={() => setPageAlert(null)} className="ml-4 text-lg leading-none opacity-60 hover:opacity-100">×</button>
                </div>
            )}

            {patients.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">🧑‍⚕️</div>
                    <p className="text-lg font-semibold text-slate-200">No patients found</p>
                    <p className="text-sm mt-1 text-slate-500">Patients will appear once appointments are booked</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {patients.map(patient => {
                        const initials = patient.user?.fullName
                            ? patient.user.fullName.split(" ").slice(0, 2).map(n => n.charAt(0).toUpperCase()).join("")
                            : "P";
                        return (
                            <div key={patient.id} className="rounded-2xl p-5 hover:border-cyan-400/20 transition-all" style={cardStyle}>
                                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                    {/* Patient Info */}
                                    <div className="flex items-start gap-3 flex-1 min-w-0">
                                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 text-cyan-300"
                                            style={{ background: "rgba(34,211,238,0.12)" }}>
                                            {initials}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-semibold text-slate-200">{patient.user?.fullName || "Unknown"}</h3>
                                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-slate-500">
                                                {patient.user?.email && <span>✉️ {patient.user.email}</span>}
                                                {patient.user?.phone && <span>📞 {patient.user.phone}</span>}
                                                <span>📅 {patient.appointmentCount} appointment{patient.appointmentCount !== 1 ? "s" : ""}</span>
                                                {patient.lastVisit && (
                                                    <span>🕐 Last: {new Date(patient.lastVisit).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    {/* Action Buttons */}
                                    <div className="flex flex-wrap gap-2">
                                        {ACTION_BTNS.map(btn => (
                                            <button key={btn.type} onClick={() => openModal(btn.type, patient)}
                                                className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all"
                                                style={{ background: `rgba(${btn.color},0.1)`, border: `1px solid rgba(${btn.color},0.25)`, color: `rgb(${btn.color})` }}>
                                                {btn.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {activeModal?.type === "vitals" && <VitalsModal patient={activeModal.patient} onClose={closeModal} onSuccess={handleSuccess} />}
            {activeModal?.type === "record" && <MedicalRecordModal patient={activeModal.patient} patientAppointments={activeModal.patientAppointments} onClose={closeModal} onSuccess={handleSuccess} />}
            {activeModal?.type === "prescription" && <PrescriptionModal patient={activeModal.patient} onClose={closeModal} onSuccess={handleSuccess} />}
            {activeModal?.type === "lab" && <LabOrderModal patient={activeModal.patient} onClose={closeModal} onSuccess={handleSuccess} />}
            {activeModal?.type === "reports" && <LabReportsModal patient={activeModal.patient} onClose={closeModal} />}
        </div>
    );
}

function LabReportsModal({ patient, onClose }) {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        getPatientLabReports(patient.id)
            .then(res => {
                if (res.success) {
                    setReports(res.data || []);
                } else {
                    setError(res.message || "Failed to load reports.");
                }
            })
            .catch(err => {
                setError(err.response?.data?.message || "Consent required or failed to access patient data.");
            })
            .finally(() => setLoading(false));
    }, [patient.id]);

    return (
        <ModalShell title="Lab Reports" subtitle={patient.user?.fullName} onClose={onClose}>
            {loading ? (
                <div className="flex items-center justify-center py-10 text-slate-400">
                    <div className="w-5 h-5 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mr-3" />
                    Loading patient lab reports...
                </div>
            ) : error ? (
                <div className="text-center py-10">
                    <div className="text-5xl mb-3">⚠️</div>
                    <p className="text-red-400 font-semibold mb-1">Access Denied</p>
                    <p className="text-slate-500 text-sm">{error}</p>
                    <button onClick={onClose} className="mt-5 px-5 py-2 rounded-lg text-sm font-semibold text-slate-300 hover:text-white transition-colors"
                        style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)" }}>Close</button>
                </div>
            ) : reports.length === 0 ? (
                <div className="text-center py-10">
                    <div className="text-5xl mb-3">📋</div>
                    <p className="text-slate-200 font-semibold mb-1">No Lab Reports Found</p>
                    <p className="text-slate-500 text-sm">No laboratory reports have been uploaded for this patient yet.</p>
                </div>
            ) : (
                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                    {reports.map(rep => {
                        const dateStr = new Date(rep.uploadedAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric"
                        });
                        return (
                            <div key={rep.id} className="rounded-xl p-4 transition-all"
                                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                                <div className="flex justify-between items-start gap-4">
                                    <div>
                                        <h4 className="font-bold text-slate-200">{rep.labOrder?.testName || "Laboratory Report"}</h4>
                                        <p className="text-xs text-slate-500 mt-1">Uploaded by: {rep.uploadedUser?.fullName || "Lab Technician"}</p>
                                        <p className="text-xs text-slate-500 mt-0.5">Uploaded Date: {dateStr}</p>
                                        {rep.resultSummary && (
                                            <div className="mt-2 p-2.5 rounded-lg bg-black/20 border border-white/5 text-xs text-slate-300">
                                                <span className="font-semibold text-slate-400">Summary: </span>
                                                {rep.resultSummary}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        {rep.criticalFlag && (
                                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 text-red-400 animate-pulse">
                                                ⚠️ Critical
                                            </span>
                                        )}
                                        <a href={`${import.meta.env.VITE_SERVER_URL}${rep.reportFileUrl}`} target="_blank" rel="noreferrer"
                                            className="px-3 py-1.5 text-xs font-semibold rounded-lg text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 transition-all text-center">
                                            📄 Open PDF
                                        </a>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </ModalShell>
    );
}

export default Patients;

