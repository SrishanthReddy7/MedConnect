import { useEffect, useState } from "react";
import { getMyHospital, updateHospitalProfile, updateHospitalResources } from "../../../api/hospital.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const inputCls = "w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all";
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.08)" };
const selectStyle = { background: "#081028", border: "1px solid rgba(255,255,255,0.08)" };
const labelCls = "block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide capitalize";

const INFO_FIELDS = [
    { key: "name", label: "Hospital Name" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "address", label: "Address" },
    { key: "city", label: "City" },
    { key: "state", label: "State" },
    { key: "country", label: "Country" },
    { key: "pincode", label: "Pincode" },
];

const RESOURCE_FIELDS = [
    { key: "bedCountGeneral", label: "General Beds", icon: "🛏️" },
    { key: "bedCountICU", label: "ICU Beds", icon: "🫀" },
    { key: "bedCountEmergency", label: "Emergency Beds", icon: "🚨" },
    { key: "bedCountNICU", label: "NICU Beds", icon: "👶" },
    { key: "operationTheatreTotal", label: "Operation Theatres", icon: "🔬" },
    { key: "ambulanceTotal", label: "Ambulances", icon: "🚑" },
];

function SectionCard({ icon, title, subtitle, children }) {
    return (
        <div className="rounded-2xl p-6 mb-6" style={cardStyle}>
            <div className="flex items-center gap-3 mb-6 pb-4" style={{ borderBottom: "1px solid rgba(34,211,238,0.06)" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                    style={{ background: "rgba(99,102,241,0.1)" }}>{icon}</div>
                <div>
                    <h2 className="text-lg font-bold text-white">{title}</h2>
                    {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
                </div>
            </div>
            {children}
        </div>
    );
}

function Settings() {
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState(null);
    const [form, setForm] = useState({
        name: "", email: "", phone: "", address: "", city: "", state: "", country: "", pincode: "", timezone: "Asia/Kolkata",
        bedCountGeneral: 0, bedCountICU: 0, bedCountEmergency: 0, bedCountNICU: 0, operationTheatreTotal: 0, ambulanceTotal: 0,
    });

    const showAlert = (type, message) => { setAlert({ type, message }); setTimeout(() => setAlert(null), 5000); };

    useEffect(() => {
        getMyHospital()
            .then(r => {
                const h = r.data;
                setForm({ name: h.name || "", email: h.email || "", phone: h.phone || "", address: h.address || "", city: h.city || "", state: h.state || "", country: h.country || "", pincode: h.pincode || "", timezone: h.timezone || "Asia/Kolkata", bedCountGeneral: h.bedCountGeneral || 0, bedCountICU: h.bedCountICU || 0, bedCountEmergency: h.bedCountEmergency || 0, bedCountNICU: h.bedCountNICU || 0, operationTheatreTotal: h.operationTheatreTotal || 0, ambulanceTotal: h.ambulanceTotal || 0 });
            })
            .catch(() => showAlert("error", "Failed to load hospital settings."))
            .finally(() => setLoading(false));
    }, []);

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await updateHospitalProfile({ name: form.name, email: form.email, phone: form.phone, address: form.address, city: form.city, state: form.state, country: form.country, pincode: form.pincode, timezone: form.timezone });
            await updateHospitalResources({ bedCountGeneral: Number(form.bedCountGeneral), bedCountICU: Number(form.bedCountICU), bedCountEmergency: Number(form.bedCountEmergency), bedCountNICU: Number(form.bedCountNICU), operationTheatreTotal: Number(form.operationTheatreTotal), ambulanceTotal: Number(form.ambulanceTotal) });
            showAlert("success", "Hospital settings saved successfully.");
        } catch (err) { showAlert("error", err.response?.data?.message || "Update failed. Please try again."); }
    };

    if (loading) return <LoadingSpinner message="Loading settings..." />;

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-black text-white">Settings</h1>
                <p className="text-slate-400 mt-1">Manage hospital profile and resource configuration</p>
            </div>

            {alert && (
                <div className="flex items-center justify-between rounded-xl px-4 py-3 mb-6 text-sm font-medium"
                    style={alert.type === "success"
                        ? { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34D399" }
                        : { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171" }}>
                    <span>{alert.message}</span>
                    <button onClick={() => setAlert(null)} className="ml-4 text-lg leading-none opacity-60 hover:opacity-100">×</button>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <SectionCard icon="🏥" title="Hospital Information" subtitle="Update basic hospital details and contact info">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {INFO_FIELDS.map(({ key, label }) => (
                            <div key={key}>
                                <label className={labelCls}>{label}</label>
                                <input name={key} value={form[key]} onChange={handleChange} placeholder={label} className={inputCls} style={inputStyle} />
                            </div>
                        ))}
                        <div>
                            <label className={labelCls}>Timezone</label>
                            <select name="timezone" value={form.timezone} onChange={handleChange} className={inputCls} style={selectStyle}>
                                <option value="Asia/Kolkata" style={{ background: "#081028" }}>Asia/Kolkata (IST)</option>
                                <option value="UTC" style={{ background: "#081028" }}>UTC</option>
                                <option value="America/New_York" style={{ background: "#081028" }}>America/New_York (EST)</option>
                                <option value="Europe/London" style={{ background: "#081028" }}>Europe/London (GMT)</option>
                            </select>
                        </div>
                    </div>
                </SectionCard>

                <SectionCard icon="🛏️" title="Hospital Resources" subtitle="Configure bed counts and facility capacities">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {RESOURCE_FIELDS.map(({ key, label, icon }) => (
                            <div key={key}>
                                <label className={labelCls}><span className="mr-1">{icon}</span>{label}</label>
                                <input name={key} type="number" min="0" value={form[key]} onChange={handleChange} className={inputCls} style={inputStyle} />
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 pt-5 flex justify-end" style={{ borderTop: "1px solid rgba(34,211,238,0.06)" }}>
                        <button type="submit"
                            className="flex items-center gap-2 text-white font-semibold px-6 py-2.5 rounded-xl transition-all"
                            style={{ background: "linear-gradient(135deg,#4F46E5,#6366F1)" }}>
                            💾 Save Settings
                        </button>
                    </div>
                </SectionCard>
            </form>
        </div>
    );
}

export default Settings;