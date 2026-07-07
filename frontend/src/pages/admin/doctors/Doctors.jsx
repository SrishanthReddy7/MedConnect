import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { getDoctors, createDoctor, updateDoctor, deactivateDoctor } from "../../../api/doctor.api";
import { getMyDepartments } from "../../../api/department.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const modalStyle = { background: "#0B1739", border: "1px solid rgba(99,102,241,0.15)" };
const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const inputCls = "w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all";
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.08)" };
const selectStyle = { background: "#081028", border: "1px solid rgba(255,255,255,0.08)" };
const labelCls = "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

function Modal({ title, subtitle, onClose, children }) {
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 px-4">
            <div className="rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" style={modalStyle}>
                <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: "1px solid rgba(99,102,241,0.1)" }}>
                    <div>
                        <h2 className="text-xl font-bold text-white">{title}</h2>
                        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white text-2xl leading-none">×</button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
}

function Field({ label, children }) {
    return (
        <div>
            <label className={labelCls}>{label}</label>
            {children}
        </div>
    );
}

function FormError({ msg }) {
    if (!msg) return null;
    return <div className="rounded-xl px-4 py-3 text-sm text-red-400 mb-4" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{msg}</div>;
}

function ModalActions({ submitLabel, onCancel }) {
    return (
        <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 text-white font-semibold py-2.5 rounded-xl transition-all"
                style={{ background: "linear-gradient(135deg,#4F46E5,#6366F1)" }}>{submitLabel}</button>
            <button type="button" onClick={onCancel}
                className="flex-1 font-semibold py-2.5 rounded-xl transition-all text-slate-300 hover:text-white"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>Cancel</button>
        </div>
    );
}

function Doctors() {
    const [doctors, setDoctors] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState(null);
    const [alert, setAlert] = useState(null);
    const [error, setError] = useState("");

    const [form, setForm] = useState({ fullName: "", email: "", password: "", phone: "", departmentId: "", licenseNumber: "", specialization: "", consultationFee: "", qualification: "", experienceYears: "", bio: "" });
    const [editForm, setEditForm] = useState({ specialization: "", consultationFee: "", qualification: "", experienceYears: "", bio: "" });

    const location = useLocation();
    const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 4000); };

    useEffect(() => { fetchDoctors(); fetchDepartments(); }, [location.search]);

    const fetchDoctors = async () => {
        setLoading(true);
        try { const r = await getDoctors(); setDoctors(r.data || []); }
        catch (err) { console.error(err); }
        finally { setLoading(false); }
    };
    const fetchDepartments = async () => {
        try { const r = await getMyDepartments(); if (r?.success) setDepartments(r.data); }
        catch (err) { console.error(err); }
    };

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
    const handleEditChange = e => setEditForm({ ...editForm, [e.target.name]: e.target.value });
    const resetForm = () => setForm({ fullName: "", email: "", password: "", phone: "", departmentId: "", licenseNumber: "", specialization: "", consultationFee: "", qualification: "", experienceYears: "", bio: "" });

    const handleSubmit = async (e) => {
        e.preventDefault(); setError("");
        try {
            const r = await createDoctor(form);
            if (r.success) { showAlert("success", "Doctor created successfully."); setIsModalOpen(false); resetForm(); fetchDoctors(); }
        } catch (err) { setError(err.response?.data?.message || "Failed to create doctor."); }
    };

    const handleEditClick = (doc) => {
        setEditingDoctor(doc);
        setEditForm({ specialization: doc.specialization || "", consultationFee: doc.consultationFee || "", qualification: doc.qualification || "", experienceYears: doc.experienceYears || "", bio: doc.bio || "" });
        setError("");
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault(); setError("");
        try {
            const r = await updateDoctor(editingDoctor.id, {
                specialization: editForm.specialization,
                consultationFee: editForm.consultationFee !== "" ? parseFloat(editForm.consultationFee) : null,
                qualification: editForm.qualification || null,
                experienceYears: editForm.experienceYears !== "" ? parseInt(editForm.experienceYears) : null,
                bio: editForm.bio || null,
            });
            if (r.success) { showAlert("success", "Doctor updated successfully."); setEditingDoctor(null); fetchDoctors(); }
        } catch (err) { setError(err.response?.data?.message || "Failed to update doctor."); }
    };

    const handleDeactivate = async (docId) => {
        if (!window.confirm("Deactivate this doctor?")) return;
        try { await deactivateDoctor(docId); showAlert("success", "Doctor deactivated."); fetchDoctors(); }
        catch (err) { showAlert("error", err.response?.data?.message || "Failed to deactivate."); }
    };

    if (loading) return <LoadingSpinner message="Loading doctors..." />;

    const inputEl = (name, placeholder, type = "text", extra = {}) => (
        <input name={name} type={type} placeholder={placeholder} value={form[name]} onChange={handleChange}
            className={inputCls} style={inputStyle} {...extra} />
    );

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-black text-white">Doctors</h1>
                    <p className="text-slate-400 mt-1">Manage your hospital's medical staff</p>
                </div>
                <button onClick={() => { setError(""); setIsModalOpen(true); }}
                    className="flex items-center gap-2 text-white font-semibold px-5 py-2.5 rounded-xl transition-all text-sm"
                    style={{ background: "linear-gradient(135deg,#4F46E5,#6366F1)" }}>
                    + Add Doctor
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

            {doctors.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">👨‍⚕️</div>
                    <p className="text-lg font-semibold text-slate-200">No doctors registered</p>
                    <p className="text-sm mt-1 text-slate-500">Click "+ Add Doctor" to register the first doctor.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {doctors.map(doc => {
                        const name = doc.user?.fullName || "—";
                        const isActive = doc.user?.isActive !== false;
                        return (
                            <div key={doc.id} className="rounded-2xl p-5 hover:border-indigo-400/20 transition-all" style={cardStyle}>
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-3 flex-1 min-w-0">
                                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 text-indigo-300"
                                            style={{ background: "rgba(99,102,241,0.15)" }}>
                                            {name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <p className="font-bold text-slate-200">Dr. {name}</p>
                                                {!isActive && <span className="px-2 py-0.5 text-xs font-semibold rounded-full text-red-400" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)" }}>Inactive</span>}
                                            </div>
                                            <p className="text-sm text-indigo-400 font-medium mt-0.5">{doc.specialization || "—"}</p>
                                            <div className="flex flex-wrap gap-3 mt-1.5 text-xs text-slate-500">
                                                {doc.department?.name && <span>🏥 {doc.department.name}</span>}
                                                {doc.consultationFee != null && <span>💰 ₹{doc.consultationFee}</span>}
                                                {doc.experienceYears && <span>🎓 {doc.experienceYears} yrs exp</span>}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <button onClick={() => handleEditClick(doc)}
                                            className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all text-yellow-400"
                                            style={{ background: "rgba(234,179,8,0.1)", border: "1px solid rgba(234,179,8,0.2)" }}>
                                            ✏️ Edit
                                        </button>
                                        <button onClick={() => handleDeactivate(doc.id)} disabled={!isActive}
                                            className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all disabled:opacity-30 text-red-400"
                                            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                            🚫 Deactivate
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add Doctor Modal */}
            {isModalOpen && (
                <Modal title="Add New Doctor" onClose={() => { setIsModalOpen(false); setError(""); }}>
                    <FormError msg={error} />
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <Field label="Full Name *">{inputEl("fullName", "Dr. Jane Smith", "text", { required: true })}</Field>
                            <Field label="Email *">{inputEl("email", "doctor@hospital.com", "email", { required: true })}</Field>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Field label="Password *">{inputEl("password", "Min 6 characters", "password", { required: true })}</Field>
                            <Field label="Phone *">{inputEl("phone", "+91-XXXXXXXXXX", "text", { required: true })}</Field>
                        </div>
                        <Field label="Department *">
                            <select name="departmentId" value={form.departmentId} onChange={handleChange} required className={inputCls} style={selectStyle}>
                                <option value="" style={{ background: "#081028" }}>Select Department</option>
                                {departments.map(d => <option key={d.id} value={d.id} style={{ background: "#081028" }}>{d.name}</option>)}
                            </select>
                        </Field>
                        <div className="grid grid-cols-2 gap-4">
                            <Field label="License Number *">{inputEl("licenseNumber", "MCI-XXXXXXX", "text", { required: true })}</Field>
                            <Field label="Specialization *">{inputEl("specialization", "e.g. Cardiology", "text", { required: true })}</Field>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Field label="Consultation Fee (₹)">{inputEl("consultationFee", "500", "number")}</Field>
                            <Field label="Experience (years)">{inputEl("experienceYears", "5", "number")}</Field>
                        </div>
                        <Field label="Qualification">{inputEl("qualification", "MBBS, MD...")}</Field>
                        <Field label="Bio">
                            <textarea name="bio" placeholder="Short professional summary..." value={form.bio} onChange={handleChange}
                                rows={3} className={`${inputCls} resize-none`} style={inputStyle} />
                        </Field>
                        <ModalActions submitLabel="Create Doctor" onCancel={() => { setIsModalOpen(false); setError(""); }} />
                    </form>
                </Modal>
            )}

            {/* Edit Modal */}
            {editingDoctor && (
                <Modal title="Edit Doctor Profile" subtitle={`Dr. ${editingDoctor.user?.fullName}`} onClose={() => { setEditingDoctor(null); setError(""); }}>
                    <FormError msg={error} />
                    <form onSubmit={handleEditSubmit} className="space-y-4">
                        <Field label="Specialization *">
                            <input name="specialization" placeholder="e.g. Cardiology" value={editForm.specialization} onChange={handleEditChange}
                                required className={inputCls} style={inputStyle} />
                        </Field>
                        <div className="grid grid-cols-2 gap-4">
                            <Field label="Consultation Fee (₹) *">
                                <input name="consultationFee" type="number" placeholder="500" value={editForm.consultationFee} onChange={handleEditChange}
                                    required className={inputCls} style={inputStyle} />
                            </Field>
                            <Field label="Experience (years)">
                                <input name="experienceYears" type="number" placeholder="5" value={editForm.experienceYears} onChange={handleEditChange}
                                    className={inputCls} style={inputStyle} />
                            </Field>
                        </div>
                        <Field label="Qualification">
                            <input name="qualification" placeholder="MBBS, MD..." value={editForm.qualification} onChange={handleEditChange}
                                className={inputCls} style={inputStyle} />
                        </Field>
                        <Field label="Bio">
                            <textarea name="bio" placeholder="Professional summary..." value={editForm.bio} onChange={handleEditChange}
                                rows={3} className={`${inputCls} resize-none`} style={inputStyle} />
                        </Field>
                        <ModalActions submitLabel="Save Changes" onCancel={() => { setEditingDoctor(null); setError(""); }} />
                    </form>
                </Modal>
            )}
        </div>
    );
}

export default Doctors;