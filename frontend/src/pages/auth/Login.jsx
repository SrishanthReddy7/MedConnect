import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../../api/auth.api";
import Register from "./Register";

function Login() {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({ email: "", password: "" });

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const response = await loginUser(form);

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(response.data.user));

            const user = response.data.user;
            if (user.role === "SUPER_ADMIN") navigate("/superadmin/dashboard");
            else if (user.role === "HOSPITAL_ADMIN") navigate("/admin/dashboard");
            else if (user.role === "DOCTOR") navigate("/doctor/dashboard");
            else if (user.role === "PATIENT") navigate("/patient/dashboard");
            else if (user.role === "PHARMACIST") navigate("/pharmacist/dashboard");
            else if (user.role === "LAB_TECHNICIAN") navigate("/labtech/dashboard");


        } catch (err) {
            setError(err.response?.data?.message || "Login failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-brand-dark flex items-center justify-center px-4 py-8 relative overflow-hidden">
            {/* Background glows */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-md relative z-10">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-2.5 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
                            <span className="text-base font-black text-white">M</span>
                        </div>
                        <span className="text-2xl font-bold text-white tracking-tight">MedConnect</span>
                    </Link>
                    <h1 className="text-3xl font-black text-white mb-2">Welcome Back</h1>
                    <p className="text-slate-400">Sign in to continue to MedConnect</p>
                </div>

                {/* Card */}
                <div className="glass-strong rounded-2xl p-8">
                    {/* Tabs */}
                    <div className="flex rounded-xl bg-brand-dark/60 p-1 mb-6">
                        {["Login", "Register"].map((tab) => (
                            <button key={tab} type="button"
                                onClick={() => { setIsLogin(tab === "Login"); setError(""); }}
                                className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${(tab === "Login") === isLogin
                                    ? "bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-glow-teal"
                                    : "text-slate-400 hover:text-white"
                                    }`}>
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-medium">
                            {error}
                        </div>
                    )}

                    {isLogin ? (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Email */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Email</label>
                                <input
                                    type="email" name="email" value={form.email}
                                    onChange={handleChange} required autoComplete="email"
                                    placeholder="you@example.com"
                                    className="w-full bg-brand-dark/60 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-400/50 focus:shadow-glow-sm transition-all"
                                />
                            </div>

                            {/* Password */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password" value={form.password}
                                        onChange={handleChange} required autoComplete="current-password"
                                        placeholder="••••••••"
                                        className="w-full bg-brand-dark/60 border border-white/10 rounded-xl px-4 py-3 pr-12 text-white text-sm placeholder-slate-600 focus:outline-none focus:border-cyan-400/50 focus:shadow-glow-sm transition-all"
                                    />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-400 transition-colors text-sm">
                                        {showPassword ? "👁️" : "🙈"}
                                    </button>
                                </div>
                            </div>

                            <button type="submit" disabled={loading}
                                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-bold text-sm hover:opacity-90 disabled:opacity-60 transition-all shadow-glow-teal mt-2">
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                        Signing in...
                                    </span>
                                ) : "Sign In →"}
                            </button>
                        </form>
                    ) : (
                        <Register onToggleToLogin={() => setIsLogin(true)} />
                    )}
                </div>

                <p className="text-center text-slate-600 text-xs mt-6">
                    <Link to="/" className="text-slate-500 hover:text-cyan-400 transition-colors">← Back to Home</Link>
                </p>
            </div>
        </div>
    );
}

export default Login;