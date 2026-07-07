import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllHospitals, getDoctorsByHospital } from "../../../api/doctor.api";
import { getAvailableSlots, bookAppointment } from "../../../api/appointment.api";

const fmt = (iso, opts) => iso ? new Date(iso).toLocaleString("en-IN", opts) : "—";
const fmtDate = iso => fmt(iso, { day: "numeric", month: "short", year: "numeric" });
const fmtTime = iso => fmt(iso, { hour: "2-digit", minute: "2-digit", hour12: true });

const STEPS = ["Hospital", "Doctor", "Slot", "Confirm"];

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };
const modalStyle = { background: "#0B1739", border: "1px solid rgba(34,211,238,0.12)" };
const inputStyle = { background: "rgba(8,16,40,0.6)", border: "1px solid rgba(255,255,255,0.1)" };

function StepBar({ current }) {
    return (
        <div className="flex items-center mb-8">
            {STEPS.map((label, i) => {
                const done = i < current;
                const active = i === current;
                return (
                    <div key={label} className="flex-1 flex items-center">
                        <div className="flex flex-col items-center">
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all`}
                                style={{
                                    background: done ? "#0D9488" : active ? "rgba(13,148,136,0.1)" : "rgba(255,255,255,0.04)",
                                    borderColor: done || active ? "#0D9488" : "rgba(255,255,255,0.08)",
                                    color: done ? "white" : active ? "#2DD4BF" : "#475569"
                                }}>
                                {done ? "✓" : i + 1}
                            </div>
                            <span className="text-xs mt-1 font-semibold"
                                style={{ color: active ? "#2DD4BF" : done ? "#0D9488" : "#475569" }}>
                                {label}
                            </span>
                        </div>
                        {i < STEPS.length - 1 && (
                            <div className="flex-1 h-0.5 mx-1 mb-4 transition-all rounded-full"
                                style={{ background: done ? "#0D9488" : "rgba(255,255,255,0.06)" }} />
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function Row({ icon, label, value }) {
    return (
        <div className="flex items-center gap-3">
            <span className="text-lg w-7 flex-shrink-0">{icon}</span>
            <div className="flex-1 flex items-center justify-between">
                <span className="text-sm text-slate-500 font-medium">{label}</span>
                <span className="text-sm font-semibold text-slate-200">{value || "—"}</span>
            </div>
        </div>
    );
}

function BookAppointment() {
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [alert, setAlert] = useState(null);
    const [booking, setBooking] = useState(false);
    const [hospitals, setHospitals] = useState([]);
    const [hospLoading, setHospLoading] = useState(true);
    const [hospSearch, setHospSearch] = useState("");
    const [selectedHospital, setSelectedHospital] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [docLoading, setDocLoading] = useState(false);
    const [docSearch, setDocSearch] = useState("");
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [slots, setSlots] = useState([]);
    const [slotLoading, setSlotLoading] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [confirmation, setConfirmation] = useState(null);

    useEffect(() => {
        getAllHospitals()
            .then(res => setHospitals(res.data || []))
            .catch(() => setAlert({ type: "error", message: "Failed to load hospitals." }))
            .finally(() => setHospLoading(false));
    }, []);

    const handleSelectHospital = async (hosp) => {
        setSelectedHospital(hosp); setSelectedDoctor(null); setSelectedSlot(null); setSlots([]);
        setDocLoading(true); setStep(1);
        try { const res = await getDoctorsByHospital(hosp.id); setDoctors(res.data || []); }
        catch { setAlert({ type: "error", message: "Failed to load doctors." }); }
        finally { setDocLoading(false); }
    };

    const handleSelectDoctor = async (doc) => {
        setSelectedDoctor(doc); setSelectedSlot(null); setSlotLoading(true); setStep(2);
        try { const res = await getAvailableSlots(doc.id); setSlots(res.data || []); }
        catch { setAlert({ type: "error", message: "Failed to load slots." }); }
        finally { setSlotLoading(false); }
    };

    const handleSelectSlot = (slot) => { setSelectedSlot(slot); setStep(3); };

    const handleBook = async () => {
        if (!selectedSlot || !selectedDoctor || !selectedHospital) return;
        setBooking(true); setAlert(null);
        try {
            const res = await bookAppointment({ slotId: selectedSlot.id, doctorId: selectedDoctor.id, hospitalId: selectedHospital.id });
            setConfirmation(res.data);
        } catch (err) {
            setAlert({ type: "error", message: err.response?.data?.message || "Booking failed." });
            setBooking(false);
        }
    };

    const filteredHospitals = hospitals.filter(h => `${h.name} ${h.city} ${h.state}`.toLowerCase().includes(hospSearch.toLowerCase()));
    const filteredDoctors = doctors.filter(d => `${d.user?.fullName} ${d.specialization} ${d.department?.name}`.toLowerCase().includes(docSearch.toLowerCase()));
    const slotsByDate = slots.reduce((acc, slot) => {
        const d = new Date(slot.startTime).toDateString();
        if (!acc[d]) acc[d] = [];
        acc[d].push(slot);
        return acc;
    }, {});

    return (
        <div className="max-w-3xl mx-auto">
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">Book Appointment</h1>
                <p className="text-slate-400 mt-1">Find a doctor and schedule your visit in 4 steps</p>
            </div>

            <StepBar current={step} />

            {alert && (
                <div className="flex items-center justify-between rounded-xl px-4 py-3 mb-5 text-sm font-medium"
                    style={alert.type === "success"
                        ? { background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34D399" }
                        : { background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171" }}>
                    <span>{alert.message}</span>
                    <button onClick={() => setAlert(null)} className="ml-4 text-lg leading-none opacity-60 hover:opacity-100">×</button>
                </div>
            )}

            {/* STEP 0: Hospital */}
            {step === 0 && (
                <div>
                    <div className="mb-4">
                        <input type="text" placeholder="Search hospital by name or city..." value={hospSearch}
                            onChange={e => setHospSearch(e.target.value)}
                            className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all"
                            style={inputStyle} />
                    </div>
                    {hospLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : filteredHospitals.length === 0 ? (
                        <div className="text-center py-16 text-slate-500"><div className="text-5xl mb-3">🏥</div><p className="font-semibold">No hospitals found</p></div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-4">
                            {filteredHospitals.map(h => (
                                <button key={h.id} onClick={() => handleSelectHospital(h)}
                                    className="rounded-2xl p-5 text-left hover:border-cyan-400/30 transition-all group" style={cardStyle}>
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                                            style={{ background: "rgba(45,212,191,0.1)" }}>🏥</div>
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-200 group-hover:text-teal-400 transition-colors">{h.name}</p>
                                            {h.city && <p className="text-sm text-slate-500 mt-0.5">📍 {[h.city, h.state].filter(Boolean).join(", ")}</p>}
                                            {h.phone && <p className="text-xs text-slate-600 mt-0.5">📞 {h.phone}</p>}
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* STEP 1: Doctor */}
            {step === 1 && (
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <button onClick={() => setStep(0)} className="text-teal-400 text-sm font-semibold hover:text-teal-300 transition-colors">← Back</button>
                        <div className="flex-1 rounded-xl px-4 py-2" style={{ background: "rgba(45,212,191,0.06)", border: "1px solid rgba(45,212,191,0.15)" }}>
                            <p className="text-sm font-semibold text-teal-400">🏥 {selectedHospital?.name}</p>
                        </div>
                    </div>
                    <div className="mb-4">
                        <input type="text" placeholder="Search doctor by name or specialization..." value={docSearch}
                            onChange={e => setDocSearch(e.target.value)}
                            className="w-full rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none transition-all"
                            style={inputStyle} />
                    </div>
                    {docLoading ? (
                        <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>
                    ) : filteredDoctors.length === 0 ? (
                        <div className="text-center py-16 text-slate-500"><div className="text-5xl mb-3">👨‍⚕️</div><p className="font-semibold">No doctors found at this hospital</p></div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-4">
                            {filteredDoctors.map(d => (
                                <button key={d.id} onClick={() => handleSelectDoctor(d)}
                                    className="rounded-2xl p-5 text-left hover:border-cyan-400/30 transition-all group" style={cardStyle}>
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold text-teal-300 flex-shrink-0"
                                            style={{ background: "rgba(45,212,191,0.12)" }}>
                                            {(d.user?.fullName || "D").charAt(0).toUpperCase()}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-200 group-hover:text-teal-400 transition-colors">Dr. {d.user?.fullName || "—"}</p>
                                            {d.specialization && <p className="text-sm text-teal-400 font-medium mt-0.5">{d.specialization}</p>}
                                            {d.department?.name && <p className="text-xs text-slate-500 mt-0.5">🏢 {d.department.name}</p>}
                                            {d.consultationFee != null && <p className="text-xs text-slate-600 mt-0.5">💰 ₹{d.consultationFee} consultation</p>}
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* STEP 2: Slots */}
            {step === 2 && (
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <button onClick={() => setStep(1)} className="text-teal-400 text-sm font-semibold hover:text-teal-300 transition-colors">← Back</button>
                        <div className="flex-1 rounded-xl px-4 py-2" style={{ background: "rgba(45,212,191,0.06)", border: "1px solid rgba(45,212,191,0.15)" }}>
                            <p className="text-sm font-semibold text-teal-400">👨‍⚕️ Dr. {selectedDoctor?.user?.fullName} — {selectedDoctor?.specialization}</p>
                        </div>
                    </div>
                    {slotLoading ? (
                        <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>
                    ) : slots.length === 0 ? (
                        <div className="text-center py-16 text-slate-500">
                            <div className="text-5xl mb-3">📅</div>
                            <p className="font-semibold">No available slots for this doctor</p>
                            <p className="text-sm mt-1">Try a different doctor or check back later.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {Object.entries(slotsByDate).map(([date, dateSlots]) => (
                                <div key={date}>
                                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">📅 {date}</p>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                        {dateSlots.map(slot => (
                                            <button key={slot.id} onClick={() => handleSelectSlot(slot)} disabled={slot.status !== "AVAILABLE"}
                                                className="rounded-xl p-3 text-center text-sm font-semibold transition-all"
                                                style={slot.status === "AVAILABLE"
                                                    ? { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(34,211,238,0.1)", color: "#94A3B8" }
                                                    : { background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", color: "#334155", cursor: "not-allowed" }}>
                                                <p>{fmtTime(slot.startTime)}</p>
                                                <p className="text-xs font-normal mt-0.5 opacity-60">to {fmtTime(slot.endTime)}</p>
                                                {slot.status !== "AVAILABLE" && <span className="text-xs opacity-40 capitalize">{slot.status.toLowerCase()}</span>}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* STEP 3: Confirm */}
            {step === 3 && selectedSlot && (
                <div>
                    <div className="flex items-center gap-3 mb-6">
                        <button onClick={() => setStep(2)} className="text-teal-400 text-sm font-semibold hover:text-teal-300 transition-colors">← Back</button>
                        <span className="text-sm text-slate-500">Review your booking</span>
                    </div>
                    <div className="rounded-2xl p-6 mb-6" style={cardStyle}>
                        <h2 className="text-xl font-bold text-white mb-5">Booking Summary</h2>
                        <div className="space-y-4">
                            <Row icon="🏥" label="Hospital" value={selectedHospital?.name} />
                            <Row icon="👨‍⚕️" label="Doctor" value={`Dr. ${selectedDoctor?.user?.fullName}`} />
                            <Row icon="🩺" label="Specialization" value={selectedDoctor?.specialization} />
                            <Row icon="📅" label="Date" value={fmtDate(selectedSlot.startTime)} />
                            <Row icon="🕐" label="Time" value={`${fmtTime(selectedSlot.startTime)} – ${fmtTime(selectedSlot.endTime)}`} />
                            {selectedDoctor?.consultationFee != null && <Row icon="💰" label="Consultation Fee" value={`₹${selectedDoctor.consultationFee}`} />}
                        </div>
                    </div>
                    <button onClick={handleBook} disabled={booking}
                        className="w-full text-white font-bold py-3.5 rounded-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                        style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                        {booking ? (
                            <span className="flex items-center justify-center gap-2">
                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                Booking...
                            </span>
                        ) : "✅ Confirm Booking"}
                    </button>
                </div>
            )}

            {/* Confirmation Modal */}
            {confirmation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
                    <div className="rounded-2xl shadow-2xl w-full max-w-md p-7 text-center" style={modalStyle}>
                        <div className="w-16 h-16 rounded-full flex items-center justify-center text-4xl mx-auto mb-4"
                            style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)" }}>🎉</div>
                        <h2 className="text-2xl font-bold text-white mb-1">Appointment Booked!</h2>
                        <p className="text-slate-400 text-sm mb-6">Your appointment is pending doctor confirmation.</p>
                        <div className="rounded-xl p-4 text-left space-y-3 mb-6" style={{ background: "rgba(45,212,191,0.05)", border: "1px solid rgba(45,212,191,0.15)" }}>
                            <Row icon="🆔" label="ID" value={confirmation.id?.slice(0, 8) + "..."} />
                            <Row icon="👨‍⚕️" label="Doctor" value={`Dr. ${selectedDoctor?.user?.fullName}`} />
                            <Row icon="🏥" label="Hospital" value={selectedHospital?.name} />
                            <Row icon="📅" label="Date" value={fmtDate(selectedSlot?.startTime)} />
                            <Row icon="🕐" label="Time" value={`${fmtTime(selectedSlot?.startTime)} – ${fmtTime(selectedSlot?.endTime)}`} />
                        </div>
                        <button onClick={() => navigate("/patient/appointments")}
                            className="w-full text-white font-bold py-3 rounded-xl transition-all"
                            style={{ background: "linear-gradient(135deg,#0F766E,#0D9488)" }}>
                            View My Appointments →
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default BookAppointment;
