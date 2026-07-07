import { useEffect, useState } from "react";
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from "../../../api/department.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const modalStyle = { background: "#0B1739", border: "1px solid rgba(99,102,241,0.15)" };
const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const inputCls = "w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all";
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.08)" };
const labelCls = "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide";

function Modal({ title, subtitle, onClose, children }) {
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
            <div className="rounded-2xl shadow-2xl w-full max-w-md" style={modalStyle}>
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

function FormActions({ submitLabel, onSubmit, onCancel }) {
    return (
        <div className="flex gap-3 pt-1">
            <button type="button" onClick={onSubmit}
                className="flex-1 text-white font-semibold py-2.5 rounded-xl transition-all"
                style={{ background: "linear-gradient(135deg,#4F46E5,#6366F1)" }}>{submitLabel}</button>
            <button type="button" onClick={onCancel}
                className="flex-1 font-semibold py-2.5 rounded-xl transition-all text-slate-300 hover:text-white"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>Cancel</button>
        </div>
    );
}

function Departments() {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [error, setError] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingDepartment, setEditingDepartment] = useState(null);
    const [form, setForm] = useState({ name: "", description: "" });
    const [editForm, setEditForm] = useState({ name: "", description: "" });

    const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 4000); };

    useEffect(() => { fetchDepartments(); }, []);

    const fetchDepartments = async () => {
        try { const r = await getDepartments(); setDepartments(r.data || []); }
        catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
    const handleEditChange = e => setEditForm({ ...editForm, [e.target.name]: e.target.value });

    const handleSubmit = async () => {
        setError("");
        try {
            const r = await createDepartment(form);
            setDepartments([...departments, r.data]);
            setShowModal(false); setForm({ name: "", description: "" });
            showAlert("success", "Department created successfully.");
        } catch (err) { setError(err.response?.data?.message || "Failed to create department."); }
    };

    const handleEditClick = dept => {
        setEditingDepartment(dept); setEditForm({ name: dept.name, description: dept.description || "" }); setError("");
    };

    const handleEditSubmit = async () => {
        setError("");
        try {
            const r = await updateDepartment(editingDepartment.id, editForm);
            if (r.success) { showAlert("success", "Department updated."); setEditingDepartment(null); fetchDepartments(); }
        } catch (err) { setError(err.response?.data?.message || "Failed to update department."); }
    };

    const handleDeleteClick = async (id) => {
        if (!window.confirm("Delete this department?")) return;
        try { await deleteDepartment(id); showAlert("success", "Department deleted."); fetchDepartments(); }
        catch (err) { showAlert("error", err.response?.data?.message || "Failed to delete department."); }
    };

    if (loading) return <LoadingSpinner message="Loading departments..." />;

    const DeptForm = ({ f, onChange, err, onSubmit, submitLabel, onCancel }) => (
        <>
            {err && <div className="rounded-xl px-4 py-3 text-sm text-red-400 mb-4" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{err}</div>}
            <div className="space-y-4">
                <div>
                    <label className={labelCls}>Department Name *</label>
                    <input name="name" placeholder="e.g. Cardiology" value={f.name} onChange={onChange} className={inputCls} style={inputStyle} />
                </div>
                <div>
                    <label className={labelCls}>Description</label>
                    <textarea name="description" placeholder="Brief description..." value={f.description} onChange={onChange}
                        rows={3} className={`${inputCls} resize-none`} style={inputStyle} />
                </div>
                <FormActions submitLabel={submitLabel} onSubmit={onSubmit} onCancel={onCancel} />
            </div>
        </>
    );

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-black text-white">Departments</h1>
                    <p className="text-slate-400 mt-1">Manage clinical departments in your hospital</p>
                </div>
                <button onClick={() => { setError(""); setShowModal(true); }}
                    className="flex items-center gap-2 text-white font-semibold px-5 py-2.5 rounded-xl transition-all text-sm"
                    style={{ background: "linear-gradient(135deg,#4F46E5,#6366F1)" }}>
                    + Add Department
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

            {departments.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">🏥</div>
                    <p className="text-lg font-semibold text-slate-200">No departments found</p>
                    <p className="text-sm mt-1 text-slate-500">Click "+ Add Department" to create one.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {departments.map(dept => (
                        <div key={dept.id} className="rounded-2xl p-5 hover:border-indigo-400/20 transition-all" style={cardStyle}>
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                                        style={{ background: "rgba(99,102,241,0.12)" }}>🏥</div>
                                    <div className="min-w-0">
                                        <p className="font-bold text-slate-200">{dept.name}</p>
                                        {dept.description && <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">{dept.description}</p>}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <button onClick={() => handleEditClick(dept)}
                                        className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all text-yellow-400"
                                        style={{ background: "rgba(234,179,8,0.1)", border: "1px solid rgba(234,179,8,0.2)" }}>
                                        ✏️ Edit
                                    </button>
                                    <button onClick={() => handleDeleteClick(dept.id)}
                                        className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-all text-red-400"
                                        style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                                        🗑 Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showModal && (
                <Modal title="Add Department" onClose={() => { setShowModal(false); setError(""); }}>
                    <DeptForm f={form} onChange={handleChange} err={error} onSubmit={handleSubmit} submitLabel="Create" onCancel={() => { setShowModal(false); setError(""); }} />
                </Modal>
            )}
            {editingDepartment && (
                <Modal title="Edit Department" subtitle={editingDepartment.name} onClose={() => { setEditingDepartment(null); setError(""); }}>
                    <DeptForm f={editForm} onChange={handleEditChange} err={error} onSubmit={handleEditSubmit} submitLabel="Save Changes" onCancel={() => { setEditingDepartment(null); setError(""); }} />
                </Modal>
            )}
        </div>
    );
}

export default Departments;