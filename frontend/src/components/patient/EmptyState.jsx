function EmptyState({ icon, title, subtitle }) {
    return (
        <div className="rounded-2xl text-center py-16 px-6"
            style={{ background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" }}>
            <div className="text-5xl mb-4">{icon || "📭"}</div>
            <p className="text-lg font-semibold text-slate-200">{title}</p>
            {subtitle && <p className="text-sm mt-1 text-slate-500">{subtitle}</p>}
        </div>
    );
}

export default EmptyState;
