import { useEffect, useState } from "react";
import { getMyNotifications, markNotificationRead, markAllNotificationsRead } from "../../../api/notification.api";
import StatusBadge from "../../../components/patient/StatusBadge";
import EmptyState from "../../../components/patient/EmptyState";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [markingId, setMarkingId] = useState(null);
    const [markingAll, setMarkingAll] = useState(false);

    useEffect(() => {
        getMyNotifications()
            .then(r => setNotifications(r.data || []))
            .catch(e => setError(e.response?.data?.message || "Failed to load notifications."))
            .finally(() => setLoading(false));
    }, []);

    const handleMarkRead = async (id) => {
        if (markingId) return;
        setMarkingId(id);
        try {
            await markNotificationRead(id);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
        } catch (err) { console.error(err); }
        finally { setMarkingId(null); }
    };

    const handleMarkAllRead = async () => {
        if (markingAll) return;
        setMarkingAll(true);
        try {
            await markAllNotificationsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        } catch (err) { console.error(err); }
        finally { setMarkingAll(false); }
    };

    if (loading) return <LoadingSpinner message="Loading notifications..." />;

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <div>
            <div className="mb-6">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-black text-white">Notifications</h1>
                        {unreadCount > 0 && (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold text-teal-300"
                                style={{ background: "rgba(45,212,191,0.15)", border: "1px solid rgba(45,212,191,0.3)" }}>
                                {unreadCount} unread
                            </span>
                        )}
                    </div>
                    {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead} disabled={markingAll}
                            className="text-sm font-semibold text-teal-400 hover:text-teal-300 disabled:opacity-50 transition-colors px-3 py-1.5 rounded-lg"
                            style={{ border: "1px solid rgba(45,212,191,0.2)" }}>
                            {markingAll ? "Marking..." : "Mark all as read"}
                        </button>
                    )}
                </div>
                <p className="text-slate-400 mt-1">Your system notifications and alerts</p>
            </div>

            {error && (
                <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-400"
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
                    {error}
                </div>
            )}

            {notifications.length === 0 ? (
                <EmptyState icon="🔔" title="No notifications" subtitle="You're all caught up!" />
            ) : (
                <div className="grid gap-3">
                    {notifications.map(notif => (
                        <div key={notif.id} className="rounded-2xl p-5 transition-all"
                            style={{
                                background: notif.isRead ? "#0D1F3C" : "rgba(45,212,191,0.05)",
                                border: `1px solid ${notif.isRead ? "rgba(34,211,238,0.08)" : "rgba(45,212,191,0.2)"}`
                            }}>
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                                        style={{ background: notif.isRead ? "rgba(255,255,255,0.05)" : "rgba(45,212,191,0.12)" }}>
                                        🔔
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <p className={`font-${notif.isRead ? "semibold" : "bold"} text-slate-200`}>{notif.title}</p>
                                            <StatusBadge status={notif.type} />
                                            {!notif.isRead && <span className="w-2 h-2 bg-teal-400 rounded-full flex-shrink-0" />}
                                        </div>
                                        <p className="text-sm text-slate-400">{notif.message}</p>
                                        <p className="text-xs text-slate-600 mt-1">
                                            {new Date(notif.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                        </p>
                                    </div>
                                </div>
                                {!notif.isRead && (
                                    <button onClick={() => handleMarkRead(notif.id)} disabled={markingId === notif.id}
                                        className="flex-shrink-0 text-xs text-teal-400 hover:text-teal-300 font-semibold disabled:opacity-50 transition-colors whitespace-nowrap">
                                        {markingId === notif.id ? "Marking..." : "Mark read"}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Notifications;
