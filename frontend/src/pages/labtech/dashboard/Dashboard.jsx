import { useEffect, useState } from "react";
import { getAllLabOrders } from "../../../api/labTech.api";
import { Link } from "react-router-dom";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";
import SummaryCard from "../../../components/patient/SummaryCard";
import StatusBadge from "../../../components/patient/StatusBadge";

function LabTechDashboard() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    let staffName = "Lab Technician";
    try { staffName = JSON.parse(localStorage.getItem("user") || "{}")?.fullName || "Lab Technician"; }
    catch { /* noop */ }

    useEffect(() => {
        getAllLabOrders()
            .then(r => setOrders(r.data || []))
            .catch(e => setError(e.response?.data?.message || "Failed to load lab orders."))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <LoadingSpinner message="Loading dashboard..." />;

    const pending = orders.filter(o => o.status === "PENDING");
    const inProgress = orders.filter(o => o.status === "IN_PROGRESS");
    const completed = orders.filter(o => o.status === "COMPLETED");

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-black text-white">Lab Dashboard</h1>
                <p className="text-slate-400 mt-1">
                    Welcome back, <span className="text-sky-400 font-semibold">{staffName}</span>. Here's your lab overview.
                </p>
            </div>

            {error && (
                <div className="mb-6 px-4 py-3 rounded-xl text-sm text-red-400"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                    {error}
                </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <SummaryCard label="Total Orders" value={orders.length} icon="🧪" accent="cyan" />
                <SummaryCard label="Pending" value={pending.length} icon="⏳" accent="orange" />
                <SummaryCard label="In Progress" value={inProgress.length} icon="🔬" accent="sky" />
                <SummaryCard label="Completed" value={completed.length} icon="✅" accent="emerald" />
            </div>

            <div className="rounded-2xl p-6" style={{ background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" }}>
                <div className="flex items-center justify-between mb-5">
                    <h2 className="text-lg font-bold text-white">Pending Orders</h2>
                    <Link to="/labtech/orders" className="text-sm text-sky-400 hover:text-sky-300 font-semibold transition-colors">
                        View all →
                    </Link>
                </div>

                {pending.length === 0 ? (
                    <p className="text-slate-500 text-sm text-center py-10">No pending lab orders 🎉</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                                    {["Patient", "Test", "Doctor", "Scheduled"].map(h => (
                                        <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide pb-3 pr-4">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {pending.slice(0, 8).map(order => (
                                    <tr key={order.id} className="hover:bg-white/5 transition-colors"
                                        style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                                        <td className="py-3 pr-4 font-medium text-slate-200">{order.patient?.user?.fullName || "—"}</td>
                                        <td className="py-3 pr-4 text-slate-400">{order.testName}</td>
                                        <td className="py-3 pr-4 text-slate-500 text-xs">Dr. {order.doctor?.user?.fullName || "—"}</td>
                                        <td className="py-3 text-slate-500 text-xs">
                                            {order.scheduledAt ? new Date(order.scheduledAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default LabTechDashboard;
