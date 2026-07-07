// Dark-theme status badge — works for all statuses across the application
const STATUS_MAP = {
    // Appointments
    PENDING: { bg: "rgba(234,179,8,0.15)", border: "rgba(234,179,8,0.3)", text: "#FCD34D" },
    CONFIRMED: { bg: "rgba(34,211,238,0.12)", border: "rgba(34,211,238,0.25)", text: "#22D3EE" },
    CHECKED_IN: { bg: "rgba(168,85,247,0.15)", border: "rgba(168,85,247,0.3)", text: "#C084FC" },
    COMPLETED: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399" },
    CANCELLED: { bg: "rgba(100,116,139,0.15)", border: "rgba(100,116,139,0.3)", text: "#94A3B8" },
    NO_SHOW: { bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.3)", text: "#F87171" },
    RESCHEDULED: { bg: "rgba(249,115,22,0.12)", border: "rgba(249,115,22,0.3)", text: "#FB923C" },
    // Prescriptions
    PROCESSING: { bg: "rgba(34,211,238,0.12)", border: "rgba(34,211,238,0.25)", text: "#22D3EE" },
    FULFILLED: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399" },
    // Lab Orders
    IN_PROGRESS: { bg: "rgba(168,85,247,0.15)", border: "rgba(168,85,247,0.3)", text: "#C084FC" },
    SCHEDULED: { bg: "rgba(34,211,238,0.12)", border: "rgba(34,211,238,0.2)", text: "#22D3EE" },
    // Leave
    APPROVED: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.3)", text: "#34D399" },
    REJECTED: { bg: "rgba(239,68,68,0.12)", border: "rgba(239,68,68,0.3)", text: "#F87171" },
    // Notifications
    IN_APP: { bg: "rgba(45,212,191,0.12)", border: "rgba(45,212,191,0.2)", text: "#2DD4BF" },
    EMAIL: { bg: "rgba(99,102,241,0.12)", border: "rgba(99,102,241,0.2)", text: "#818CF8" },
    SMS: { bg: "rgba(249,115,22,0.12)", border: "rgba(249,115,22,0.3)", text: "#FB923C" },
};

function StatusBadge({ status }) {
    const colors = STATUS_MAP[status] || { bg: "rgba(100,116,139,0.15)", border: "rgba(100,116,139,0.3)", text: "#94A3B8" };
    return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: colors.bg, border: `1px solid ${colors.border}`, color: colors.text }}>
            {(status || "").replace(/_/g, " ")}
        </span>
    );
}

export default StatusBadge;
