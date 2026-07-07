import { useState } from "react";
import { Link } from "react-router-dom";
import { submitOnboardingRequest } from "../../../api/superadmin.api";

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)", backdropFilter: "blur(12px)" };
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.08)" };

function OnboardingRequest() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        country: "India",
        pincode: "",
        registrationProof: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const res = await submitOnboardingRequest(form);
            if (res.success) {
                setSubmitted(true);
            } else {
                setError(res.message || "Failed to submit request.");
            }
        } catch (err) {
            setError(err.response?.data?.message || "An error occurred during submission.");
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-[#081028] flex items-center justify-center p-6">
                <div className="w-full max-w-xl rounded-3xl p-8 text-center" style={cardStyle}>
                    <div className="w-20 h-20 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mx-auto mb-6 text-4xl">
                        🏥
                    </div>
                    <h1 className="text-2xl font-black text-white mb-3">Registration Request Submitted!</h1>
                    <p className="text-slate-400 text-sm leading-relaxed mb-6">
                        Thank you for applying to onboard your hospital onto MedConnect.
                        Our platform administration team will verify your registration proof and contact information shortly.
                        You will receive an email update once your application is actioned.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Link to="/login" className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-br from-indigo-500 to-indigo-600 hover:opacity-95 transition-all">
                            Go to Login
                        </Link>
                        <Link to="/" className="px-6 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition-all" style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#081028] flex items-center justify-center p-6 relative py-12">
            {/* Background elements */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-purple-500/5 blur-[120px] pointer-events-none" />

            <div className="w-full max-w-2xl rounded-3xl p-8 sm:p-10 relative z-10" style={cardStyle}>
                {/* Brand */}
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-black text-white">
                        M
                    </div>
                    <span className="text-white font-bold text-xs tracking-tight">MedConnect Hospital Network</span>
                </div>

                <div className="mb-8">
                    <h1 className="text-2xl font-black text-white">Onboard Your Hospital</h1>
                    <p className="text-slate-400 text-sm mt-1">Submit your details to register as a partner clinic on the platform</p>
                </div>

                {error && (
                    <div className="rounded-xl px-4 py-3 mb-6 text-sm text-red-400"
                        style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                        ⚠️ {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* General Info */}
                    <div className="space-y-4">
                        <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-widest border-b border-indigo-400/10 pb-1 mb-2">Hospital Details</h2>

                        <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Hospital Name *</label>
                            <input type="text" name="name" required placeholder="e.g. City General Hospital & Research Center"
                                value={form.name} onChange={handleChange}
                                className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:shadow-glow-sm transition-all"
                                style={inputStyle} />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Official Email *</label>
                                <input type="email" name="email" required placeholder="contact@cityhospital.com"
                                    value={form.email} onChange={handleChange}
                                    className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:shadow-glow-sm transition-all"
                                    style={inputStyle} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Contact Number *</label>
                                <input type="text" name="phone" required placeholder="+91 98765 43210"
                                    value={form.phone} onChange={handleChange}
                                    className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:shadow-glow-sm transition-all"
                                    style={inputStyle} />
                            </div>
                        </div>
                    </div>

                    {/* Address details */}
                    <div className="space-y-4 pt-2">
                        <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-widest border-b border-indigo-400/10 pb-1 mb-2">Address & Location</h2>

                        <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Street Address *</label>
                            <input type="text" name="address" required placeholder="Building, Street, Area name"
                                value={form.address} onChange={handleChange}
                                className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:shadow-glow-sm transition-all"
                                style={inputStyle} />
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div className="col-span-2 sm:col-span-1">
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">City *</label>
                                <input type="text" name="city" required placeholder="Mumbai"
                                    value={form.city} onChange={handleChange}
                                    className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:shadow-glow-sm transition-all"
                                    style={inputStyle} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">State *</label>
                                <input type="text" name="state" required placeholder="Maharashtra"
                                    value={form.state} onChange={handleChange}
                                    className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:shadow-glow-sm transition-all"
                                    style={inputStyle} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Pincode *</label>
                                <input type="text" name="pincode" required placeholder="400001"
                                    value={form.pincode} onChange={handleChange}
                                    className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:shadow-glow-sm transition-all"
                                    style={inputStyle} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Country *</label>
                                <input type="text" name="country" required placeholder="India"
                                    value={form.country} onChange={handleChange}
                                    className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:shadow-glow-sm transition-all"
                                    style={inputStyle} />
                            </div>
                        </div>
                    </div>

                    {/* Registration proof */}
                    <div className="space-y-4 pt-2">
                        <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-widest border-b border-indigo-400/10 pb-1 mb-2">Verification Proof</h2>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Registration Proof / License Number Link (Optional)</label>
                            <input type="text" name="registrationProof" placeholder="https://drive.google.com/your-license-pdf"
                                value={form.registrationProof} onChange={handleChange}
                                className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:shadow-glow-sm transition-all"
                                style={inputStyle} />
                            <p className="text-xs text-slate-500 mt-1">Please provide a URL to your license document (PDF/Image) or register id to speed up review.</p>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
                        <Link to="/login" className="text-sm font-semibold text-slate-400 hover:text-indigo-400 transition-colors">
                            Already registered? Click here to Log In
                        </Link>
                        <button type="submit" disabled={loading}
                            className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-br from-indigo-500 to-indigo-600 hover:opacity-95 hover:scale-[1.01] active:scale-[0.99] transition-all"
                            style={{ boxShadow: "0 0 20px rgba(99, 102, 241, 0.2)" }}>
                            {loading ? "Submitting Application..." : "Submit Application"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default OnboardingRequest;
