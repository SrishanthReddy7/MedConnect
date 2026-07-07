import { useEffect, useState } from "react";
import { getMyPatientProfile } from "../../../api/patient.api";
import LoadingSpinner from "../../../components/patient/LoadingSpinner";

const cardStyle = { background: "#0D1F3C", border: "1px solid rgba(34,211,238,0.08)" };

function InfoRow({ label, value }) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 py-3.5"
            style={{ borderBottom: "1px solid rgba(34,211,238,0.06)" }}>
            <span className="text-xs font-semibold text-slate-500 sm:w-44 flex-shrink-0 uppercase tracking-wide">{label}</span>
            <span className="text-sm text-slate-200 font-medium">
                {value || <span className="text-slate-600 italic">Not provided</span>}
            </span>
        </div>
    );
}

function Profile() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        getMyPatientProfile()
            .then(r => setProfile(r.data))
            .catch(e => setError(e.response?.data?.message || "Failed to load profile."))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <LoadingSpinner message="Loading profile..." />;
    if (error) return (
        <div className="px-4 py-3 rounded-xl text-sm text-red-400"
            style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)" }}>
            {error}
        </div>
    );

    const fullName = profile?.user?.fullName || "Patient";
    const initials = fullName.split(" ").slice(0, 2).map(n => n.charAt(0).toUpperCase()).join("");
    const dob = profile?.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : null;
    const allergiesDisplay = Array.isArray(profile?.allergies)
        ? profile.allergies.join(", ")
        : typeof profile?.allergies === "string" ? profile.allergies : null;

    return (
        <div className="max-w-2xl">
            <div className="mb-6">
                <h1 className="text-3xl font-black text-white">My Profile</h1>
                <p className="text-slate-400 mt-1">Your personal and medical information</p>
            </div>

            <div className="rounded-2xl p-6" style={cardStyle}>
                {/* Avatar */}
                <div className="flex items-center gap-4 mb-6 pb-6" style={{ borderBottom: "1px solid rgba(34,211,238,0.08)" }}>
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0 text-teal-300"
                        style={{ background: "linear-gradient(135deg,rgba(20,184,166,0.2),rgba(34,211,238,0.15))", border: "1px solid rgba(45,212,191,0.3)" }}>
                        {initials}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">{fullName}</h2>
                        <p className="text-teal-400 text-sm font-medium mt-0.5">Patient</p>
                        {profile?.user?.email && <p className="text-slate-500 text-xs mt-0.5">{profile.user.email}</p>}
                    </div>
                </div>

                <div>
                    <InfoRow label="Full Name" value={profile?.user?.fullName} />
                    <InfoRow label="Email" value={profile?.user?.email} />
                    <InfoRow label="Phone" value={profile?.user?.phone} />
                    <InfoRow label="Gender" value={profile?.gender} />
                    <InfoRow label="Date of Birth" value={dob} />
                    <InfoRow label="Blood Group" value={profile?.bloodGroup} />
                    <InfoRow label="Allergies" value={allergiesDisplay} />
                </div>

                <div className="mt-6 pt-4" style={{ borderTop: "1px solid rgba(34,211,238,0.06)" }}>
                    <button disabled
                        className="px-5 py-2.5 rounded-xl text-sm font-semibold cursor-not-allowed"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", color: "#475569" }}
                        title="Edit profile — coming soon">
                        ✏️ Edit Profile (Coming Soon)
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Profile;
