import { useEffect, useState } from "react";
import { getAllLabOrders } from "../../../api/labTech.api";
import { Link } from "react-router-dom";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const FILTERS = ["ALL", "PENDING", "IN_PROGRESS", "COMPLETED"];

const STATUS_CHIP = {
    PENDING: { bg: "rgba(234,179,8,0.12)", border: "rgba(234,179,8,0.3)", text: "#FCD34D" },
    IN_PROGRESS: { bg: "rgba(14,165,233,0.12)", border: "rgba(14,165,233,0.3)", text: "#38BDF8" },
    COMPLETED: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399" },
    CANCELLED: { bg: "rgba(100,116,139,0.15)", border: "rgba(100,116,139,0.3)", text: "#94A3B8" },
};

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const fmtDate = iso => iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

function LabOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeFilter, setActiveFilter] = useState("ALL");

    useEffect(() => {
        getAllLabOrders()
            .then(r => setOrders(r.data || []))
            .catch(err => setError(err.response?.data?.message || "Failed to load lab orders."))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <LoadingSpinner message="Loading lab orders..." />;

    const filtered = activeFilter === "ALL" ? orders : orders.filter(o => o.status === activeFilter);

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-black text-white">Lab Orders</h1>
                    <p className="text-slate-400 mt-1">All patient lab orders assigned to this lab</p>
                </div>
                <Link to="/labtech/upload"
                    className="flex items-center gap-2 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-all"
                    style={{ background: "linear-gradient(135deg,#0369A1,#0EA5E9)" }}>
                    <span>📤</span> Upload Report
                </Link>
            </div>

            {error && (
                <div className="rounded-xl px-4 py-3 mb-4 text-sm text-red-400"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{error}</div>
            )}

            {/* Filter tabs */}
            <div className="flex flex-wrap gap-2 mb-6">
                {FILTERS.map(tab => {
                    const count = tab === "ALL" ? orders.length : orders.filter(o => o.status === tab).length;
                    return (
                        <button key={tab} onClick={() => setActiveFilter(tab)}
                            className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all"
                            style={activeFilter === tab
                                ? { background: "linear-gradient(135deg,#0369A1,#0EA5E9)", color: "white" }
                                : { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(14,165,233,0.15)", color: "#94A3B8" }}>
                            {tab.replace("_", " ")} <span className="opacity-60 text-xs ml-1">({count})</span>
                        </button>
                    );
                })}
            </div>

            {filtered.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">🧪</div>
                    <p className="text-lg font-semibold text-slate-200">No lab orders found</p>
                    <p className="text-sm text-slate-500 mt-1">{activeFilter !== "ALL" ? `No ${activeFilter.replace("_", " ").toLowerCase()} orders` : "No lab orders in the system yet"}</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filtered.map(order => {
                        const hasReport = !!order.labReport;
                        const sc = STATUS_CHIP[order.status] || STATUS_CHIP.CANCELLED;
                        const patientName = order.patient?.user?.fullName || "—";
                        const doctorName = order.doctor?.user?.fullName || "—";

                        return (
                            <div key={order.id} className="rounded-2xl p-5 hover:border-sky-400/20 transition-all" style={cardStyle}>
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <p className="font-bold text-slate-200">{order.testName}</p>
                                            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                                                style={{ background: sc.bg, border: `1px solid ${sc.border}`, color: sc.text }}>
                                                {order.status.replace("_", " ")}
                                            </span>
                                            {hasReport && order.labReport.criticalFlag && (
                                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold text-red-400"
                                                    style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)" }}>
                                                    🚨 CRITICAL
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-slate-400">Patient: <span className="font-medium text-slate-300">{patientName}</span></p>
                                        <p className="text-sm text-slate-500">Ordered by Dr. {doctorName}</p>
                                        {order.instructions && <p className="text-xs text-slate-500 mt-1 italic">📋 {order.instructions}</p>}
                                        {order.scheduledAt && <p className="text-xs text-slate-600 mt-0.5">Scheduled: {fmtDate(order.scheduledAt)}</p>}
                                    </div>

                                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                        {hasReport ? (
                                            <a href={`import.meta.env.VITE_SERVER_URL${order.labReport.reportFileUrl}`}
                                                target="_blank" rel="noopener noreferrer"
                                                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all text-sky-400"
                                                style={{ border: "1px solid rgba(14,165,233,0.3)", background: "rgba(14,165,233,0.1)" }}>
                                                📄 View Report
                                            </a>
                                        ) : (
                                            order.status !== "CANCELLED" && (
                                                <Link to={`/labtech/upload?orderId=${order.id}`}
                                                    className="flex items-center gap-1.5 text-xs text-white font-semibold px-3 py-1.5 rounded-lg transition-all"
                                                    style={{ background: "linear-gradient(135deg,#0369A1,#0EA5E9)" }}>
                                                    📤 Upload Report
                                                </Link>
                                            )
                                        )}
                                    </div>
                                </div>

                                {/* Report preview */}
                                {hasReport && (
                                    <div className="mt-3 rounded-xl p-3" style={{ background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.04)" }}>
                                        <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">Report Summary</p>
                                        <p className="text-sm text-slate-300">{order.labReport.resultSummary || "No summary provided."}</p>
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
