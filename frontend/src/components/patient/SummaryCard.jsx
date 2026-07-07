function SummaryCard({ label, value, icon, accent }) {
    // accent: "teal" | "cyan" | "indigo" | "emerald" | "sky" | "purple" | "orange"
    const gradients = {
        teal: { bg: "rgba(20,184,166,0.12)", border: "rgba(45,212,191,0.2)", text: "#2DD4BF" },
        cyan: { bg: "rgba(34,211,238,0.12)", border: "rgba(34,211,238,0.2)", text: "#22D3EE" },
        indigo: { bg: "rgba(99,102,241,0.12)", border: "rgba(99,102,241,0.2)", text: "#818CF8" },
        emerald: { bg: "rgba(16,185,129,0.12)", border: "rgba(16,185,129,0.2)", text: "#34D399" },
        sky: { bg: "rgba(56,189,248,0.12)", border: "rgba(56,189,248,0.2)", text: "#38BDF8" },
        purple: { bg: "rgba(168,85,247,0.12)", border: "rgba(168,85,247,0.2)", text: "#C084FC" },
        orange: { bg: "rgba(249,115,22,0.12)", border: "rgba(249,115,22,0.2)", text: "#FB923C" },
        rose: { bg: "rgba(244,63,94,0.12)", border: "rgba(244,63,94,0.2)", text: "#FB7185" },
    };
    const colors = gradients[accent] || gradients.teal;

    return (
        <div className="rounded-2xl p-5 flex items-center gap-4 transition-all hover:scale-[1.02]"
            style={{ background: "#0D1F3C", border: `1px solid ${colors.border}` }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ background: colors.bg }}>
                {icon}
            </div>
            <div>
                <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">{label}</p>
                <h2 className="text-3xl font-black mt-0.5" style={{ color: colors.text }}>{value}</h2>
            </div>
        </div>
    );
}

export default SummaryCard;
