import { useEffect, useState } from "react";
import { getMyReferrals } from "../../../api/referrals.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";
import EmptyState from "../../../components/patient/EmptyState";

const FILTERS = ["ALL", "SENT", "ACCEPTED", "BOOKED", "COMPLETED", "REJECTED"];

const STATUS_COLORS = {
    SENT: { bg: "rgba(34,211,238,0.12)", border: "rgba(34,211,238,0.25)", text: "#22D3EE" },
    ACCEPTED: { bg: "rgba(45,212,191,0.12)", border: "rgba(45,212,191,0.3)", text: "#2DD4BF" },
    BOOKED: { bg: "rgba(168,85,247,0.15)", border: "rgba(168,85,247,0.3)", text: "#C084FC" },
    COMPLETED: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399" },
    REJECTED: { bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.3)", text: "#F87171" },
};
const STATUS_ICONS = { SENT: "📤", ACCEPTED: "✅", BOOKED: "📅", COMPLETED: "🎉", REJECTED: "❌" };

function Referrals() {
    const [referrals, setReferrals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeFilter, setActiveFilter] = useState("ALL");

    useEffect(() => {
        getMyReferrals()
            .then(r => setReferrals(r.data || []))
            .catch(e => setError(e.response?.data?.message || "Failed to load referrals."))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <LoadingSpinner message="Loading referrals..." />;

    const filtered = activeFilter === "ALL" ? referrals : referrals.filter(r => r.status === activeFilter);
    const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">My Referrals</h1>
                <p className="text-slate-400 mt-1">Track referrals from your doctors</p>
            </div>

            {error && <div className="px-4 py-3 rounded-xl text-sm text-red-400 mb-4" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{error}</div>}

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
                {FILTERS.map(tab => {
                    const count = tab === "ALL" ? referrals.length : referrals.filter(r => r.status === tab).length;
                    return (
                        <button key={tab} onClick={() => setActiveFilter(tab)}
                            className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
                            style={activeFilter === tab
                                ? { background: "linear-gradient(135deg,#0F766E,#0D9488)", color: "white" }
                                : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(34,211,238,0.1)", color: "#94A3B8" }}>
                            {tab} <span className="opacity-60 text-xs ml-1">({count})</span>
                        </button>
                    );
                })}
            </div>

            {filtered.length === 0 ? (
                <EmptyState icon="🔗" title="No referrals found" subtitle={activeFilter !== "ALL" ? `No ${activeFilter.toLowerCase()} referrals` : "Referrals from your doctors will appear here"} />
            ) : (
                <div className="grid gap-4">
                    {filtered.map(referral => {
                        const sc = STATUS_COLORS[referral.status] || STATUS_COLORS.SENT;
                        const fromDoc = referral.referringDoctor?.user?.fullName || "—";
                        const toDoc = referral.receivingDoctor?.user?.fullName || "—";
                        const steps = ["SENT", "ACCEPTED", "BOOKED", "COMPLETED"];
                        const currentIdx = steps.indexOf(referral.status);
                        return (
                            <div key={referral.id} className="rounded-2xl p-5" style={cardStyle}>
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                                            <span className="text-xl">{STATUS_ICONS[referral.status] || "📤"}</span>
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                                                style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>
                                                {referral.status}
                                            </span>
                                        </div>
                                        <div className="space-y-1 mt-2">
                                            <p className="text-sm text-slate-400"><span className="font-semibold text-slate-300">From:</span> Dr. {fromDoc}</p>
                                            <p className="text-sm text-slate-400"><span className="font-semibold text-slate-300">To:</span> Dr. {toDoc}</p>
                                            <p className="text-sm text-slate-400"><span className="font-semibold text-slate-300">Reason:</span> {referral.reason}</p>
                                            {referral.notes && <p className="text-sm text-slate-500 italic">📝 {referral.notes}</p>}
                                        </div>
                                        <p className="text-xs text-slate-600 mt-2">
                                            Created: {new Date(referral.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                                        </p>
                                    </div>

                                    {/* Progress */}
                                    <div className="hidden md:flex flex-col gap-1.5 flex-shrink-0">
                                        {steps.map((step, idx) => {
                                            const isDone = idx <= currentIdx && referral.status !== "REJECTED";
                                            return (
                                                <div key={step} className="flex items-center gap-1.5 text-xs font-medium"
                                                    style={{ color: isDone ? "#2DD4BF" : "#334155" }}>
                                                    <div className="w-2 h-2 rounded-full" style={{ background: isDone ? "#2DD4BF" : "#334155" }} />
                                                    {step}
                                                </div>
                                            );
                                        })}
                                        {referral.status === "REJECTED" && (
                                            <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "#F87171" }}>
                                                <div className="w-2 h-2 rounded-full bg-red-400" />
                                                REJECTED
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Referrals;
