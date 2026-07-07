import { useEffect, useState } from "react";
import { Outlet, Link, useNavigate, useLocation, Navigate } from "react-router-dom";

const navLinks = [
    { to: "/doctor/dashboard", label: "Dashboard", icon: "⬡" },
    { to: "/doctor/appointments", label: "Appointments", icon: "◷" },
    { to: "/doctor/patients", label: "Patients", icon: "◉" },
    { to: "/doctor/referrals", label: "Referrals", icon: "⇌" },
    { to: "/doctor/schedule", label: "Schedule", icon: "◈" },
    { to: "/doctor/manage-slots", label: "Manage Slots", icon: "✦" },
    { to: "/doctor/profile", label: "Profile", icon: "◐" },
];

function DoctorLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    const token = localStorage.getItem("token");
    const userJson = localStorage.getItem("user");
    let isValid = true;
    let doctorName = "Doctor";

    if (!token || !userJson) {
        isValid = false;
    } else {
        try {
            const user = JSON.parse(userJson);
            if (!user || user.role !== "DOCTOR") isValid = false;
            else doctorName = user.fullName || "Doctor";
        } catch { isValid = false; }
    }

    useEffect(() => {
        const checkAuth = () => {
            const t = localStorage.getItem("token");
            const u = localStorage.getItem("user");
            let valid = true;
            if (!t || !u) { valid = false; }
            else {
                try {
                    const parsed = JSON.parse(u);
                    if (!parsed || parsed.role !== "DOCTOR") valid = false;
                } catch { valid = false; }
            }
            if (!valid) navigate("/login", { replace: true });
        };
        window.addEventListener("popstate", checkAuth);
        window.addEventListener("pageshow", checkAuth);
        return () => {
            window.removeEventListener("popstate", checkAuth);
            window.removeEventListener("pageshow", checkAuth);
        };
    }, [navigate]);

    // Close mobile sidebar on route change
    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    if (!isValid) return <Navigate to="/login" replace />;

    const handleLogout = () => {
        localStorage.clear();
        sessionStorage.clear();
        navigate("/login", { replace: true });
    };

    return (
        <div className="flex min-h-screen bg-brand-dark relative overflow-x-hidden">
            {/* Mobile Header Bar */}
            <header className="lg:hidden w-full h-16 bg-[#0B1739] border-b border-cyan-400/10 flex items-center justify-between px-6 fixed top-0 left-0 right-0 z-40">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                        <span className="text-sm font-black text-white">M</span>
                    </div>
                    <span className="text-white font-bold text-sm tracking-tight">MedConnect</span>
                </div>
                <button onClick={() => setMobileOpen(!mobileOpen)} className="text-slate-300 hover:text-white p-2">
                    <span className="text-2xl">☰</span>
                </button>
            </header>

            {/* Mobile backdrop */}
            {mobileOpen && (
                <div onClick={() => setMobileOpen(false)} className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-45" />
            )}

            {/* Sidebar */}
            <aside className={`fixed top-0 bottom-0 left-0 z-50 w-64 flex flex-col justify-between transform transition-transform duration-300 lg:relative lg:transform-none flex-shrink-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                }`}
                style={{ background: "linear-gradient(180deg, #0B1739 0%, #081028 100%)", borderRight: "1px solid rgba(34,211,238,0.08)" }}>
                <div>
                    <div className="px-6 py-6" style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center flex-shrink-0">
                                <span className="text-sm font-black text-white">M</span>
                            </div>
                            <div>
                                <p className="text-white font-bold text-sm tracking-tight">MedConnect</p>
                                <p className="text-cyan-400/70 text-xs">Doctor Portal</p>
                            </div>
                        </div>
                    </div>

                    <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                                {doctorName.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                                <p className="text-white text-sm font-semibold truncate">{doctorName}</p>
                                <p className="text-slate-500 text-xs">Physician</p>
                            </div>
                        </div>
                    </div>

                    <nav className="px-3 py-4 space-y-0.5">
                        {navLinks.map(({ to, label, icon }) => {
                            const isActive = location.pathname === to || location.pathname.startsWith(to + "/");
                            return (
                                <Link key={to} to={to}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 hover:scale-[1.02] ${isActive ? "bg-cyan-500/15 text-cyan-300" : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
                                        }`}
                                    style={isActive ? { border: "1px solid rgba(34,211,238,0.2)" } : { border: "1px solid transparent" }}>
                                    <span className={`text-base ${isActive ? "text-cyan-400" : "text-slate-500"}`}>{icon}</span>
                                    {label}
                                    {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400" />}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="px-3 py-4" style={{ borderTop: "1px solid rgba(34,211,238,0.08)" }}>
                    <button onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all">
                        <span>⇤</span> Logout
                    </button>
                </div>
            </aside>

            <main className="flex-1 overflow-auto pt-16 lg:pt-0" style={{ background: "#081028" }}>
                <div className="p-8"><Outlet /></div>
            </main>
        </div>
    );
}

export default DoctorLayout;
