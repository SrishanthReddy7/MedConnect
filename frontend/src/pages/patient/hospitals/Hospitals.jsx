import { useEffect, useState } from "react";
import { getHospitals, getHospital } from "../../../api/referrals.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const modalStyle = { background: "#0B1739", border: "1px solid rgba(34,211,238,0.12)" };

function BedBar({ label, available, total }) {
    const pct = total > 0 ? Math.round((available / total) * 100) : 0;
    const color = pct > 50 ? "#34D399" : pct > 20 ? "#FCD34D" : "#F87171";
    return (
        <div>
            <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400 font-medium">{label}</span>
                <span className="font-bold" style={{ color }}>{available}/{total} available</span>
            </div>
            <div className="h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
                <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
            </div>
        </div>
    );
}

function Hospitals() {
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [citySearch, setCitySearch] = useState("");
    const [detailModal, setDetailModal] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);

    const fetchHospitals = async (city = "") => {
        setLoading(true); setError("");
        try { const r = await getHospitals(city || undefined); setHospitals(r.data || []); }
        catch (e) { setError(e.response?.data?.message || "Failed to load hospitals."); }
        finally { setLoading(false); }
    };
    useEffect(() => { fetchHospitals(); }, []);

    const handleSearch = (e) => { e.preventDefault(); fetchHospitals(citySearch.trim()); };

    const handleViewDetail = async (hospital) => {
        setDetailModal({ basic: hospital, detail: null }); setDetailLoading(true);
        try { const r = await getHospital(hospital.id); setDetailModal({ basic: hospital, detail: r.data }); }
        catch { setDetailModal({ basic: hospital, detail: null }); }
        finally { setDetailLoading(false); }
    };

    const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.1)" };

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">Hospital Network</h1>
                <p className="text-slate-400 mt-1">Find hospitals and check real-time bed availability</p>
            </div>

            <form onSubmit={handleSearch} className="flex gap-3 mb-6">
                <input type="text" value={citySearch} onChange={e => setCitySearch(e.target.value)}
                    placeholder="Search by city (e.g. Hyderabad)"
                    className="flex-1 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400/50 transition-all"
                    style={inputStyle} />
                <button type="submit" className="text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
                    style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                    🔍 Search
                </button>
                {citySearch && (
                    <button type="button" onClick={() => { setCitySearch(""); fetchHospitals(); }}
                        className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white transition-colors"
                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                        Clear
                    </button>
                )}
            </form>

            {error && <div className="px-4 py-3 rounded-xl text-sm text-red-400 mb-4" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>{error}</div>}

            {loading ? (
                <LoadingSpinner message="Loading hospitals..." />
            ) : hospitals.length === 0 ? (
                <div className="rounded-2xl text-center py-16" style={cardStyle}>
                    <div className="text-5xl mb-3">🏥</div>
                    <p className="text-lg font-semibold text-slate-200">No hospitals found</p>
                    {citySearch && <p className="text-sm mt-1 text-slate-500">Try a different city name.</p>}
                </div>
            ) : (
                <div className="grid md:grid-cols-2 gap-4">
                    {hospitals.map(hospital => {
                        const beds = [
                            { label: "General", total: hospital.bedCountGeneral, occ: hospital.bedOccupiedGeneral },
                            { label: "ICU", total: hospital.bedCountICU, occ: hospital.bedOccupiedICU },
                            { label: "Emergency", total: hospital.bedCountEmergency, occ: hospital.bedOccupiedEmergency },
                        ];
                        return (
                            <div key={hospital.id} className="rounded-2xl p-5" style={cardStyle}>
                                <div className="mb-3">
                                    <h3 className="font-bold text-slate-200 text-lg leading-tight">🏥 {hospital.name}</h3>
                                    {hospital.city && <p className="text-sm text-slate-500 mt-0.5">📍 {[hospital.address, hospital.city, hospital.state].filter(Boolean).join(", ")}</p>}
                                    {hospital.phone && <p className="text-xs text-slate-600 mt-0.5">📞 {hospital.phone}</p>}
                                </div>
                                <div className="grid grid-cols-3 gap-2 mb-3">
                                    {beds.map(({ label, total, occ }) => {
                                        const avail = total - occ;
                                        const pct = total > 0 ? Math.round((avail / total) * 100) : 0;
                                        const color = pct > 50 ? "#34D399" : pct > 20 ? "#FCD34D" : "#F87171";
                                        const bg = pct > 50 ? "rgba(16,185,129,0.1)" : pct > 20 ? "rgba(234,179,8,0.1)" : "rgba(239,68,68,0.1)";
                                        return (
                                            <div key={label} className="rounded-xl p-2 text-center" style={{ background: bg }}>
                                                <p className="text-lg font-bold" style={{ color }}>{avail}</p>
                                                <p className="text-xs text-slate-500 font-medium">{label}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                                <button onClick={() => handleViewDetail(hospital)}
                                    className="w-full text-sm font-semibold py-2 rounded-xl transition-colors text-teal-400 hover:text-teal-300"
                                    style={{ background: "rgba(45,212,191,0.06)", border: "1px solid rgba(45,212,191,0.15)" }}>
                                    View Full Details
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Detail Modal */}
            {detailModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
                    <div className="rounded-2xl shadow-2xl w-full max-w-md p-6 max-h-[85vh] overflow-y-auto" style={modalStyle}>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-white">{detailModal.basic.name}</h2>
                            <button onClick={() => setDetailModal(null)} className="text-slate-400 hover:text-white text-2xl leading-none">×</button>
                        </div>
                        {detailLoading ? (
                            <div className="flex items-center justify-center py-10">
                                <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : detailModal.detail ? (
                            <div className="space-y-5">
                                <div>
                                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Contact</p>
                                    <p className="text-sm text-slate-300">📍 {[detailModal.detail.address, detailModal.detail.city, detailModal.detail.state, detailModal.detail.pincode].filter(Boolean).join(", ")}</p>
                                    {detailModal.detail.phone && <p className="text-sm text-slate-300">📞 {detailModal.detail.phone}</p>}
                                    {detailModal.detail.email && <p className="text-sm text-slate-300">✉️ {detailModal.detail.email}</p>}
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Bed Availability</p>
                                    <div className="space-y-3">
                                        <BedBar label="General" available={detailModal.detail.generalBedsAvailable} total={detailModal.detail.bedCountGeneral} />
                                        <BedBar label="ICU" available={detailModal.detail.icuBedsAvailable} total={detailModal.detail.bedCountICU} />
                                        <BedBar label="Emergency" available={detailModal.detail.emergencyBedsAvailable} total={detailModal.detail.bedCountEmergency} />
                                        <BedBar label="NICU" available={detailModal.detail.nicuBedsAvailable} total={detailModal.detail.bedCountNICU} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    {[
                                        { label: "OT Available", value: detailModal.detail.operationTheatreAvailable, color: "rgba(168,85,247,0.12)" },
                                        { label: "Ambulances", value: detailModal.detail.ambulanceAvailable, color: "rgba(234,179,8,0.1)" },
                                    ].map(s => (
                                        <div key={s.label} className="rounded-xl p-3 text-center" style={{ background: s.color }}>
                                            <p className="text-2xl font-bold text-white">{s.value ?? "—"}</p>
                                            <p className="text-xs text-slate-500">{s.label}</p>
                                        </div>
                                    ))}
                                </div>
                                {detailModal.detail.specialists?.length > 0 && (
                                    <div>
                                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Specializations Available</p>
                                        <div className="flex flex-wrap gap-2">
                                            {detailModal.detail.specialists.map((spec, i) => (
                                                <span key={i} className="px-2.5 py-1 rounded-full text-xs font-semibold text-teal-400"
                                                    style={{ background: "rgba(45,212,191,0.08)", border: "1px solid rgba(45,212,191,0.2)" }}>
                                                    {spec}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500 text-center py-8">Could not load details.</p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Hospitals;
