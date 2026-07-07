import { useEffect, useState } from "react";
import { getMyDoctorProfile, updateMyDoctorProfile } from "../../../api/doctor.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const inputCls = "w-full rounded-lg px-4 py-3 text-white focus:outline-none transition";
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.08)" };
const labelCls = "block mb-2 text-sm font-semibold text-slate-400";

function InfoRow({ label, value }) {
    return (
        <div>
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">{label}</p>
            <p className="text-slate-200 font-medium">{value || <span className="text-slate-600 italic text-sm">Not set</span>}</p>
        </div>
    );
}

function Profile() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [successMsg, setSuccessMsg] = useState("");
    const [errorMsg, setErrorMsg] = useState("");
    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState({ qualification: "", experienceYears: "", consultationFee: "", bio: "" });

    const fetchProfile = async () => {
        try {
            const r = await getMyDoctorProfile();
            const d = r.data;
            setProfile(d);
            setForm({
                qualification: d.qualification || "",
                experienceYears: d.experienceYears != null ? String(d.experienceYears) : "",
                consultationFee: d.consultationFee != null ? String(d.consultationFee) : "",
                bio: d.bio || "",
            });
        } catch (e) { setErrorMsg(e.response?.data?.message || "Failed to load profile."); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchProfile(); }, []);

    const handleChange = e => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setSuccessMsg(""); setErrorMsg(""); };

    const handleSubmit = async (e) => {
        e.preventDefault(); if (saving) return;
        setSuccessMsg(""); setErrorMsg(""); setSaving(true);
        try {
            await updateMyDoctorProfile({
                qualification: form.qualification || null,
                experienceYears: form.experienceYears !== "" ? Number(form.experienceYears) : null,
                consultationFee: form.consultationFee !== "" ? Number(form.consultationFee) : null,
                bio: form.bio || null,
            });
            await fetchProfile();
            setSuccessMsg("Profile updated successfully");
        } catch (e) { setErrorMsg(e.response?.data?.message || "Failed to update profile."); }
        finally { setSaving(false); }
    };

    if (loading) return <LoadingSpinner message="Loading profile..." />;

    const initials = profile?.user?.fullName ? profile.user.fullName.split(" ").slice(0, 2).map(n => n.charAt(0).toUpperCase()).join("") : "DR";

    const Alert = ({ msg, type, onClose }) => (
        <div className="flex items-center justify-between rounded-xl px-4 py-3 mb-6 text-sm font-medium"
            style={type === "success"
                ? { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34D399" }
                : { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171" }}>
            <span>{msg}</span>
            <button onClick={onClose} className="ml-4 text-lg leading-none opacity-60 hover:opacity-100">×</button>
        </div>
    );

    return (
        <div>
            <h1 className="text-3xl font-black mb-8 text-white">My Profile</h1>

            {successMsg && <Alert msg={successMsg} type="success" onClose={() => setSuccessMsg("")} />}
            {errorMsg && <Alert msg={errorMsg} type="error" onClose={() => setErrorMsg("")} />}

            {/* Profile Card */}
            <div className="rounded-2xl p-8 mb-6" style={cardStyle}>
                <div className="flex items-center gap-4 mb-6 pb-6" style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0 text-cyan-300"
                        style={{ background: "linear-gradient(135deg,rgba(34,211,238,0.15),rgba(34,211,238,0.05))", border: "1px solid rgba(34,211,238,0.25)" }}>
                        {initials}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">{profile?.user?.fullName || "—"}</h2>
                        <p className="text-cyan-400 font-medium text-sm mt-0.5">{profile?.specialization || "—"}</p>
                        {profile?.department?.name && <p className="text-slate-500 text-xs mt-0.5">{profile.department.name}</p>}
                    </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <InfoRow label="Email" value={profile?.user?.email} />
                    <InfoRow label="Phone" value={profile?.user?.phone} />
                    <InfoRow label="Specialization" value={profile?.specialization} />
                    <InfoRow label="Department" value={profile?.department?.name} />
                    <InfoRow label="License Number" value={profile?.licenseNumber} />
                    <InfoRow label="Qualification" value={profile?.qualification} />
                </div>
            </div>

            {/* Edit Form */}
            <div className="rounded-2xl p-8" style={cardStyle}>
                <h2 className="text-2xl font-semibold text-white mb-2">Update Professional Details</h2>
                <p className="text-slate-500 mb-6">Keep your qualifications and fees up to date</p>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className={labelCls}>Qualification</label>
                        <input type="text" name="qualification" value={form.qualification} onChange={handleChange}
                            placeholder="e.g. MBBS, MD, MS" className={inputCls} style={inputStyle} />
                    </div>
                    <div>
                        <label className={labelCls}>Experience (Years)</label>
                        <input type="number" name="experienceYears" value={form.experienceYears} onChange={handleChange}
                            placeholder="e.g. 5" min="0" max="60" className={inputCls} style={inputStyle} />
                    </div>
                    <div>
                        <label className={labelCls}>Consultation Fee (₹)</label>
                        <input type="number" name="consultationFee" value={form.consultationFee} onChange={handleChange}
                            placeholder="e.g. 500" min="0" step="0.01" className={inputCls} style={inputStyle} />
                    </div>
                    <div>
                        <label className={labelCls}>Bio</label>
                        <textarea name="bio" value={form.bio} onChange={handleChange}
                            placeholder="Brief professional summary..." rows={4} className={`${inputCls} resize-none`} style={inputStyle} />
                    </div>
                    <button type="submit" disabled={saving}
                        className="text-white font-semibold px-8 py-3 rounded-xl transition-all shadow-sm disabled:opacity-50"
                        style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Profile;
