import { useEffect, useState } from "react";
import { getMyLabOrders } from "../../../api/patient.api";
import StatusBadge from "../../../components/patient/StatusBadge";
import EmptyState from "../../../components/patient/EmptyState";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const FILTERS = ["ALL", "PENDING", "SCHEDULED", "COMPLETED", "CANCELLED"];

function LabOrders() {
    const [labOrders, setLabOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeFilter, setActiveFilter] = useState("ALL");

    useEffect(() => {
        getMyLabOrders()
            .then(r => setLabOrders(r.data || []))
            .catch(e => setError(e.response?.data?.message || "Failed to load lab orders."))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <LoadingSpinner message="Loading lab orders..." />;

    const filtered = activeFilter === "ALL" ? labOrders : labOrders.filter(l => l.status === activeFilter);

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">Lab Orders</h1>
                <p className="text-slate-400 mt-1">Laboratory tests ordered by your doctors</p>
            </div>

            {error && (
                <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-400"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                    {error}
                </div>
            )}

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
                {FILTERS.map(tab => {
                    const count = tab === "ALL" ? labOrders.length : labOrders.filter(l => l.status === tab).length;
                    return (
                        <button key={tab} onClick={() => setActiveFilter(tab)}
                            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all`}
                            style={activeFilter === tab
                                ? { background: "linear-gradient(135deg,#0F766E,#0D9488)", color: "white" }
                                : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(34,211,238,0.1)", color: "#94A3B8" }}>
                            {tab} <span className="opacity-60 text-xs">({count})</span>
                        </button>
                    );
                })}
            </div>

            {filtered.length === 0 ? (
                <EmptyState icon="🧪" title="No lab orders found"
                    subtitle={activeFilter !== "ALL" ? `No ${activeFilter.toLowerCase()} lab orders` : "Your lab orders will appear here once a doctor books a test"} />
            ) : (
                <div className="grid gap-4">
                    {filtered.map(order => {
                        const doctorName = order.doctor?.user?.fullName || "—";
                        const scheduledDate = order.scheduledAt ? new Date(order.scheduledAt).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "—";
                        const scheduledTime = order.scheduledAt ? new Date(order.scheduledAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : null;
                        return (
                            <div key={order.id} className="rounded-2xl p-5 hover:border-cyan-400/20 transition-all"
                                style={{ background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" }}>
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                                            style={{ background: "rgba(249,115,22,0.12)" }}>🧪</div>
                                        <div>
                                            <h3 className="font-semibold text-slate-200">{order.testName}</h3>
                                            <p className="text-xs text-teal-400 font-medium mt-0.5">Dr. {doctorName}</p>
                                            <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                                                <span>📅 {scheduledDate}</span>
                                                {scheduledTime && <span>🕐 {scheduledTime}</span>}
                                            </div>
                                            {order.instructions && <p className="text-xs text-slate-500 mt-1 italic">📝 {order.instructions}</p>}
                                        </div>
                                    </div>
                                    <StatusBadge status={order.status} />
                                </div>

                                {order.status === "COMPLETED" && order.labReport && (
                                    <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between flex-wrap gap-2 text-xs">
                                        <div className="text-slate-400">
                                            <span>Summary: </span>
                                            <span className="text-slate-300 font-medium">{order.labReport.resultSummary || "No summary provided"}</span>
                                        </div>
                                        <a href={`import.meta.env.VITE_SERVER_URL${order.labReport.reportFileUrl}`} target="_blank" rel="noreferrer"
                                            className="px-4 py-2 font-semibold rounded-xl text-white bg-gradient-to-r from-teal-500 to-cyan-500 hover:opacity-95 transition-all shadow-glow-teal flex items-center gap-1.5 ml-auto">
                                            📄 View Report
                                        </a>
                                    </div>
                                )}
                            </div>

                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default LabOrders;
