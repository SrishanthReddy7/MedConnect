import { useState } from "react";
import axiosInstance from "../../api/axios";

function Register({ onToggleToLogin }) {
    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        phone: "",
        role: "PATIENT"
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const payload = {
                fullName: form.fullName,
                email: form.email,
                password: form.password,
                phone: form.phone,
                role: "PATIENT"
            };
            const response = await axiosInstance.post("/auth/register", payload);
            if (response.data?.success) {
                alert("Registration successful! Please login to continue.");
                onToggleToLogin();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    const inputCls = "w-full bg-brand-dark/60 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-400/50 focus:shadow-glow-sm transition-all";
    const labelCls = "block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide";

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
                <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-medium">
                    {error}
                </div>
            )}

            <div>
                <label className={labelCls}>Full Name</label>
                <input type="text" name="fullName" placeholder="Jane Doe"
                    value={form.fullName} onChange={handleChange}
                    className={inputCls} required />
            </div>

            <div>
                <label className={labelCls}>Email</label>
                <input type="email" name="email" placeholder="you@example.com"
                    value={form.email} onChange={handleChange}
                    className={inputCls} required />
            </div>

            <div>
                <label className={labelCls}>Password</label>
                <div className="relative">
                    <input type={showPassword ? "text" : "password"} name="password"
                        placeholder="••••••••" value={form.password}
                        onChange={handleChange} className={`${inputCls} pr-12`} required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-400 transition-colors text-sm">
                        {showPassword ? "👁️" : "🙈"}
                    </button>
                </div>
            </div>

            <div>
                <label className={labelCls}>Phone</label>
                <input type="tel" name="phone" placeholder="+91 98765 43210"
                    value={form.phone} onChange={handleChange}
                    className={inputCls} required />
            </div>

            <button type="submit" disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-bold text-sm hover:opacity-90 disabled:opacity-60 transition-all shadow-glow-teal mt-2">
                {loading ? (
                    <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Creating account...
                    </span>
                ) : "Create Account →"}
            </button>
        </form>
    );
}

export default Register;
