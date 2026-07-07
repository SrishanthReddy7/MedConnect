import { useEffect, useState } from "react";
import { getAdmins, createAdmin, toggleAdminStatus, resetAdminPassword } from "../../../api/superadmin.api";
import { getHospitals } from "../../../api/hospital.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const modalStyle = { background: "#0B1739", border: "1px solid rgba(124,58,237,0.2)" };
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.08)" };

function Admins() {
    const [admins, setAdmins] = useState([]);
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [error, setError] = useState("");

    // Modals state
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createForm, setCreateForm] = useState({
        fullName: "",
        email: "",
        password: "",
        hospitalId: "",
        phone: ""
    });

    const [resettingId, setResettingId] = useState(null);
    const [resettingName, setResettingName] = useState("");
    const [newPassword, setNewPassword] = useState("");

    const [actionLoading, setActionLoading] = useState(false);

    const loadData = async () => {
        try {
            const [adminsRes, hospitalsRes] = await Promise.all([
                getAdmins(),
                getHospitals()
            ]);

            if (adminsRes.success) {
                setAdmins(adminsRes.data || []);
            }
            if (hospitalsRes.success) {
                setHospitals(hospitalsRes.data || []);
            }
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load administration accounts.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const showAlert = (type, message) => {
        setAlert({ type, message });
        setTimeout(() => setAlert(null), 4000);
    };

    const handleCreateSubmit = async (e) => {
        e.preventDefault();
        if (!createForm.hospitalId) {
            alert("Please select a target hospital.");
            return;
        }
        setActionLoading(true);
        try {
            await createAdmin(createForm);
            showAlert("success", "Hospital admin account created successfully!");
            setShowCreateModal(false);
            setCreateForm({
                fullName: "",
                email: "",
                password: "",
                hospitalId: "",
                phone: ""
            });
            await loadData();
        } catch (err) {
            showAlert("error", err.response?.data?.message || "Failed to create admin account.");
        } finally {
            setActionLoading(false);
        }
    };

    const handleToggleStatus = async (adminId, currentActiveStatus) => {
        const nextStatus = !currentActiveStatus;
        const confirmMsg = `Are you sure you want to ${nextStatus ? "reactivate" : "suspend"} this hospital admin account? ${nextStatus ? "" : "They will be blocked from accessing their dashboard immediately."
            }`;

        if (!window.confirm(confirmMsg)) return;

        try {
            await toggleAdminStatus(adminId, nextStatus);
            showAlert("success", `Admin status updated to ${nextStatus ? "Active" : "Suspended"} successfully!`);
            await loadData();
        } catch (err) {
            showAlert("error", err.response?.data?.message || "Failed to update admin status.");
        }
    };

    const handleResetSubmit = async (e) => {
        e.preventDefault();
        if (newPassword.length < 6) {
            alert("Password must be at least 6 characters.");
            return;
        }
        setActionLoading(true);
        try {
            await resetAdminPassword(resettingId, newPassword);
            showAlert("success", `Password for ${resettingName} reset successfully.`);
            setResettingId(null);
            setResettingName("");
            setNewPassword("");
        } catch (err) {
            showAlert("error", err.response?.data?.message || "Failed to reset password.");
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return <LoadingSpinner message="Loading hospital admins..." />;

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black text-white">Hospital Administrator Accounts</h1>
                    <p className="text-slate-400 mt-1">Manage and provision hospital credentials and access permissions</p>
                </div>
                <button onClick={() => setShowCreateModal(true)}
                    className="flex items-center justify-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl text-white hover:scale-[1.02] active:scale-[0.98] transition-all"
                    style={{ background: "linear-gradient(135deg, #7C3AED, #6366F1)", boxShadow: "0 0 20px rgba(124, 58, 237, 0.25)" }}>
                    ➕ Add Hospital Admin
                </button>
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

            {/* Admins Table */}
            {admins.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-4">👥</div>
                    <p className="text-lg font-semibold text-slate-200">No admins provisioned</p>
                    <p className="text-sm text-slate-500 mt-1">Get started by clicking the "Add Hospital Admin" button above.</p>
                </div>
            ) : (
                <div className="rounded-2xl p-6 overflow-hidden" style={cardStyle}>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                                    {["Full Name", "Email / Phone", "Hospital Affiliation", "Status", "Actions"].map(h => (
                                        <th key={h} className={`pb-3 pr-4 text-slate-500 font-semibold text-xs uppercase tracking-wide ${h === "Status" ? "text-center" : h === "Actions" ? "text-right" : "text-left"
                                            }`}>
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {admins.map(admin => {
                                    const hospitalName = admin.hospital?.name || "Unassigned / Standalone";
                                    return (
                                        <tr key={admin.id} className="hover:bg-white/5 transition-colors"
                                            style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                                            <td className="py-3.5 pr-4 font-bold text-slate-200">{admin.fullName}</td>
                                            <td className="py-3.5 pr-4 text-slate-400">
                                                <p className="font-medium text-slate-300">{admin.email}</p>
                                                {admin.phone && <p className="text-xs text-slate-500 mt-0.5">{admin.phone}</p>}
                                            </td>
                                            <td className="py-3.5 pr-4 text-indigo-300 font-semibold">{hospitalName}</td>
                                            <td className="py-3.5 pr-4 text-center">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${admin.isActive
                                                        ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                                                        : "bg-red-500/10 border border-red-500/20 text-red-400"
                                                    }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${admin.isActive ? "bg-emerald-400" : "bg-red-400"}`} />
                                                    {admin.isActive ? "Active" : "Suspended"}
                                                </span>
                                            </td>
                                            <td className="py-3.5 text-right">
                                                <div className="flex justify-end gap-2.5">
                                                    <button onClick={() => { setResettingId(admin.id); setResettingName(admin.fullName); }}
                                                        className="text-xs font-semibold text-slate-300 hover:text-violet-400 transition-colors bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/5">
                                                        🔑 Reset Password
                                                    </button>
                                                    <button onClick={() => handleToggleStatus(admin.id, admin.isActive)}
                                                        className={`text-xs font-bold px-2.5 py-1.5 rounded-lg transition-colors ${admin.isActive
                                                                ? "text-red-400 hover:bg-red-500/10"
                                                                : "text-violet-400 hover:bg-violet-500/10"
                                                            }`}
                                                        style={admin.isActive
                                                            ? { background: "rgba(239,68,68,0.05)", border: "1px solid rgba(239,68,68,0.15)" }
                                                            : { background: "rgba(124,58,237,0.05)", border: "1px solid rgba(124,58,237,0.15)" }}>
                                                        {admin.isActive ? "⛔ Suspend" : "✔️ Activate"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Create Admin Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="rounded-2xl shadow-2xl w-full max-w-md p-6 animate-scale-up" style={modalStyle}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-white">Create Hospital Admin Account</h2>
                            <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white text-2xl leading-none">×</button>
                        </div>
                        <form onSubmit={handleCreateSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Full Name *</label>
                                <input type="text" required placeholder="e.g. Dr. Rajesh Kumar"
                                    value={createForm.fullName} onChange={e => setCreateForm({ ...createForm, fullName: e.target.value })}
                                    className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:shadow-glow-violet transition-all"
                                    style={inputStyle} />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Email Address *</label>
                                    <input type="email" required placeholder="rajesh@hospital.com"
                                        value={createForm.email} onChange={e => setCreateForm({ ...createForm, email: e.target.value })}
                                        className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:shadow-glow-violet transition-all"
                                        style={inputStyle} />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Contact Phone</label>
                                    <input type="text" placeholder="+91 9876543210"
                                        value={createForm.phone} onChange={e => setCreateForm({ ...createForm, phone: e.target.value })}
                                        className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:shadow-glow-violet transition-all"
                                        style={inputStyle} />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Select Hospital Affiliation *</label>
                                <select required value={createForm.hospitalId} onChange={e => setCreateForm({ ...createForm, hospitalId: e.target.value })}
                                    className="w-full rounded-xl px-4 py-2.5 text-sm text-slate-300 focus:outline-none focus:border-violet-500/50 focus:shadow-glow-violet transition-all"
                                    style={{ ...inputStyle, colorScheme: "dark" }}>
                                    <option value="" className="bg-[#0B1739]">-- Choose Hospital --</option>
                                    {hospitals.map(h => (
                                        <option key={h.id} value={h.id} className="bg-[#0B1739]">{h.name} ({h.city})</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Default Password *</label>
                                <input type="password" required placeholder="Min 6 characters"
                                    value={createForm.password} onChange={e => setCreateForm({ ...createForm, password: e.target.value })}
                                    className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:shadow-glow-violet transition-all"
                                    style={inputStyle} />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button type="submit" disabled={actionLoading}
                                    className="flex-1 text-white font-semibold py-2.5 rounded-xl text-sm transition-all"
                                    style={{ background: "linear-gradient(135deg, #7C3AED, #6366F1)" }}>
                                    {actionLoading ? "Saving..." : "Create Account"}
                                </button>
                                <button type="button" onClick={() => setShowCreateModal(false)}
                                    className="flex-1 font-semibold py-2.5 rounded-xl text-sm transition-all text-slate-300 hover:text-white"
                                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Reset Password Modal */}
            {resettingId && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="rounded-2xl shadow-2xl w-full max-w-md p-6 animate-scale-up" style={modalStyle}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-white">Reset Account Password</h2>
                            <button onClick={() => { setResettingId(null); setNewPassword(""); }} className="text-slate-400 hover:text-white text-2xl leading-none">×</button>
                        </div>
                        <form onSubmit={handleResetSubmit} className="space-y-4">
                            <p className="text-sm text-slate-400">
                                Resetting password for administrator: <span className="text-slate-200 font-bold">{resettingName}</span>
                            </p>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">New Secure Password *</label>
                                <input type="password" required placeholder="Min 6 characters"
                                    value={newPassword} onChange={e => setNewPassword(e.target.value)}
                                    className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500/50 focus:shadow-glow-violet transition-all"
                                    style={inputStyle} />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button type="submit" disabled={actionLoading}
                                    className="flex-1 text-white font-semibold py-2.5 rounded-xl text-sm transition-all"
                                    style={{ background: "linear-gradient(135deg, #7C3AED, #6366F1)" }}>
                                    {actionLoading ? "Updating..." : "Update Password"}
                                </button>
                                <button type="button" onClick={() => { setResettingId(null); setNewPassword(""); }}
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

export default Admins;
