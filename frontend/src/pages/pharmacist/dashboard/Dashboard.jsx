import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getPharmacyPrescriptions } from "../../../api/pharmacist.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";
import SummaryCard from "../../../components/patient/SummaryCard";
import StatusBadge from "../../../components/patient/StatusBadge";

function Dashboard() {
    const navigate = useNavigate();
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    let staffName = "Pharmacist";
    try { staffName = JSON.parse(localStorage.getItem("user") || "{}")?.fullName || "Pharmacist"; }
    catch { /* noop */ }

    useEffect(() => {
        getPharmacyPrescriptions()
            .then(r => setPrescriptions(r.data || []))
            .catch(e => setError(e.response?.data?.message || "Failed to load data."))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <LoadingSpinner message="Loading dashboard..." />;

    const pending = prescriptions.filter(p => p.status === "PENDING");
    const processing = prescriptions.filter(p => p.status === "PROCESSING");
    const fulfilled = prescriptions.filter(p => p.status === "FULFILLED");
    const cancelled = prescriptions.filter(p => p.status === "CANCELLED");

    const bars = [
        { label: "Pending", data: pending, color: "#FCD34D" },
        { label: "Processing", data: processing, color: "#22D3EE" },
        { label: "Fulfilled", data: fulfilled, color: "#34D399" },
        { label: "Cancelled", data: cancelled, color: "#64748B" },
    ];

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-black text-white">Pharmacy Dashboard</h1>
                <p className="text-slate-400 mt-1">
                    Welcome back, <span className="text-emerald-400 font-semibold">{staffName}</span>. Here's your prescription overview.
                </p>
            </div>

            {error && (
                <div className="mb-6 px-4 py-3 rounded-xl text-sm text-red-400"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                    {error}
                </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <SummaryCard label="Total" value={prescriptions.length} icon="📋" accent="emerald" />
                <SummaryCard label="Pending" value={pending.length} icon="⏳" accent="orange" />
                <SummaryCard label="Processing" value={processing.length} icon="🔄" accent="cyan" />
                <SummaryCard label="Fulfilled" value={fulfilled.length} icon="✅" accent="teal" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pending Queue */}
                <div className="rounded-2xl p-6" style={{ background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" }}>
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ background: "rgba(252,211,77,0.1)" }}>⏳</div>
                            <div>
                                <h2 className="text-base font-bold text-white">Pending Queue</h2>
                                <p className="text-xs text-slate-500">Awaiting processing</p>
                            </div>
                        </div>
                        {pending.length > 0 && (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                                style={{ background: "rgba(252,211,77,0.15)", border: "1px solid rgba(252,211,77,0.3)", color: "#FCD34D" }}>
                                {pending.length}
                            </span>
                        )}
                    </div>

                    {pending.length === 0 ? (
                        <div className="text-center py-8 text-slate-500">
                            <div className="text-4xl mb-2">🎉</div>
                            <p className="text-sm font-semibold text-slate-400">All caught up!</p>
                            <p className="text-xs mt-0.5">No pending prescriptions</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {pending.slice(0, 5).map(pres => (
                                <div key={pres.id}
                                    className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
                                    onClick={() => navigate("/pharmacist/prescriptions")}>
                                    <div className="flex items-center gap-2 min-w-0">
                                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-emerald-300 flex-shrink-0"
                                            style={{ background: "rgba(16,185,129,0.15)" }}>
                                            {(pres.patient?.user?.fullName || "P").charAt(0).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-slate-200 text-sm truncate">{pres.patient?.user?.fullName || "Patient"}</p>
                                            <p className="text-xs text-slate-500">{pres.items?.length || 0} medicine{pres.items?.length !== 1 ? "s" : ""}</p>
                                        </div>
                                    </div>
                                    <StatusBadge status="PENDING" />
                                </div>
                            ))}
                            {pending.length > 5 && (
                                <button onClick={() => navigate("/pharmacist/prescriptions")}
                                    className="w-full text-xs text-emerald-400 hover:text-emerald-300 font-semibold text-center mt-2 py-1 transition-colors">
                                    +{pending.length - 5} more — View all →
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Status Breakdown */}
                <div className="rounded-2xl p-6" style={{ background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" }}>
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg" style={{ background: "rgba(16,185,129,0.1)" }}>📊</div>
                        <div>
                            <h2 className="text-base font-bold text-white">Status Breakdown</h2>
                            <p className="text-xs text-slate-500">All-time prescription counts</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        {bars.map(({ label, data, color }) => {
                            const pct = prescriptions.length > 0 ? Math.round((data.length / prescriptions.length) * 100) : 0;
                            return (
                                <div key={label}>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-sm font-semibold text-slate-300">{label}</span>
                                        <span className="text-sm font-bold text-white">{data.length} <span className="text-xs text-slate-500 font-normal">({pct}%)</span></span>
                                    </div>
                                    <div className="w-full rounded-full h-1.5" style={{ background: "rgba(255,255,255,0.06)" }}>
                                        <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-6 pt-4" style={{ borderTop: "1px solid rgba(34,211,238,0.08)" }}>
                        <button onClick={() => navigate("/pharmacist/prescriptions")}
                            className="w-full py-2.5 rounded-xl font-semibold text-sm text-white transition-all"
                            style={{ background: "linear-gradient(135deg,#059669,#10B981)" }}>
                            View All Prescriptions →
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
