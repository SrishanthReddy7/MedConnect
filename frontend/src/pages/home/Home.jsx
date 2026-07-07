import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import homepageImg from "../../assets/homepage.png";

/* ─── Data ─────────────────────────────────────────────────── */
const features = [
  { icon: "📅", title: "Smart Appointments", desc: "Book, reschedule, and manage appointments with real-time slot availability across all specializations." },
  { icon: "📋", title: "Electronic Health Records", desc: "Secure, consent-based EHR access for doctors and patients with full medical history." },
  { icon: "💊", title: "Digital Prescriptions", desc: "Doctors issue digital prescriptions instantly dispatched to connected pharmacies." },
  { icon: "🧪", title: "Lab Reports", desc: "Lab technicians upload reports directly; patients and doctors access results instantly." },
  { icon: "🔔", title: "Smart Notifications", desc: "Real-time in-app alerts for appointments, prescriptions, lab results, and system events." },
  { icon: "🔐", title: "Consent Management", desc: "Patients control which doctors can access their medical records with granular consent controls." },
  { icon: "🔗", title: "Referral System", desc: "Doctors refer patients to specialists with a seamless digital referral workflow." },
  { icon: "🏥", title: "Hospital Management", desc: "Admins manage beds, OT availability, ambulances, and department resources in real-time." },
];

const services = [
  {
    icon: "👤", title: "Patients", accent: "from-teal-500/20 to-cyan-500/10 border-teal-500/30", iconBg: "bg-teal-500/20 text-teal-300",
    desc: "Book appointments, access your health records, manage prescriptions and lab orders — all from one secure patient portal."
  },
  {
    icon: "👨‍⚕️", title: "Doctors", accent: "from-cyan-500/20 to-blue-500/10 border-cyan-500/30", iconBg: "bg-cyan-500/20 text-cyan-300",
    desc: "Manage your schedule, view patient histories with consent, issue prescriptions, and handle referrals effortlessly."
  },
  {
    icon: "🏛️", title: "Hospital Admins", accent: "from-indigo-500/20 to-cyan-500/10 border-indigo-500/30", iconBg: "bg-indigo-500/20 text-indigo-300",
    desc: "Oversee departments, doctors, appointments, hospital resources, and doctor leave — all from a unified admin dashboard."
  },
  {
    icon: "👑", title: "Super Admins", accent: "from-indigo-600/30 via-purple-600/20 to-cyan-500/10 border-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.15)]", iconBg: "bg-indigo-500/25 text-indigo-300",
    desc: "Manages platform-wide hospital onboarding, approves new hospitals joining MedConnect, and controls admin credential provisioning across all registered hospitals."
  },
  {
    icon: "💉", title: "Pharmacists", accent: "from-emerald-500/20 to-teal-500/10 border-emerald-500/30", iconBg: "bg-emerald-500/20 text-emerald-300",
    desc: "View and fulfill digital prescriptions. Track dispensing history and manage pharmacy operations efficiently."
  },
  {
    icon: "🔬", title: "Lab Technicians", accent: "from-sky-500/20 to-cyan-500/10 border-sky-500/30", iconBg: "bg-sky-500/20 text-sky-300",
    desc: "Receive lab orders, upload diagnostic reports, and flag critical results — integrated into the patient's health record."
  },
];

const aboutHighlights = [
  { icon: "🔒", text: "Role-based Access Control" },
  { icon: "🛡️", text: "Encrypted Health Data" },
  { icon: "✅", text: "Consent-based Sharing" },
  { icon: "🔄", text: "System Interoperability" },
  { icon: "⚡", text: "Faster Care Delivery" },
  { icon: "📊", text: "Real-time Dashboards" },
];

/* ─── Navbar ────────────────────────────────────────────────── */
function Navbar({ scrollTo }) {
  const navigate = useNavigate();
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-strong border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
            <span className="text-sm font-black text-white">M</span>
          </div>
          <span className="text-xl font-bold text-white tracking-tight">MedConnect</span>
        </div>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-8">
          {[["Home", "hero"], ["Features", "features"], ["Services", "services"], ["About", "about"], ["Contact", "contact"]].map(([label, id]) => (
            <button key={id} onClick={() => scrollTo(id)}
              className="text-sm text-slate-300 hover:text-cyan-400 transition-colors font-medium">
              {label}
            </button>
          ))}
        </div>

        {/* CTA */}
        <button onClick={() => navigate("/login")}
          className="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-semibold hover:opacity-90 transition-all shadow-glow-teal">
          Login →
        </button>
      </div>
    </nav>
  );
}

/* ─── Hero ──────────────────────────────────────────────────── */
function Hero({ scrollTo, navigate }) {
  return (
    <section id="hero" className="min-h-screen flex items-center pt-20 pb-12 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center w-full">
        {/* Left */}
        <div className="animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-teal-500/30 bg-teal-500/10 text-teal-300 text-xs font-semibold mb-6">
            <span className="w-1.5 h-1.5 bg-teal-400 rounded-full animate-pulse" />
            Unified Healthcare Platform
          </div>

          <h1 className="text-5xl lg:text-6xl font-black leading-tight mb-6">
            <span className="text-white">Connected Care.</span>
            <br />
            <span className="text-gradient-teal">Better Health</span>
            <br />
            <span className="text-white">for All.</span>
          </h1>

          <p className="text-slate-300 text-lg leading-relaxed mb-8 max-w-lg">
            MedConnect securely connects patients, doctors, hospitals, labs, and pharmacies
            into one intelligent healthcare ecosystem — delivering faster, safer, and smarter care.
          </p>

          <ul className="space-y-3 mb-10">
            {["Secure encrypted health records", "Seamless appointment management", "AI-ready digital healthcare workflows"].map(item => (
              <li key={item} className="flex items-center gap-3 text-slate-300 text-sm">
                <span className="w-5 h-5 rounded-full bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400 text-xs flex-shrink-0">✓</span>
                {item}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-4">
            <button onClick={() => navigate("/login")}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white font-bold text-sm hover:opacity-90 transition-all shadow-glow-teal">
              Get Started →
            </button>
            <button onClick={() => scrollTo("features")}
              className="px-8 py-3.5 rounded-xl border border-white/10 text-white font-semibold text-sm hover:border-cyan-400/40 hover:bg-white/5 transition-all">
              Explore Features
            </button>
          </div>
        </div>

        {/* Right — Image */}
        <div className="flex justify-center items-center">
          <div className="relative animate-float">
            {/* Glow behind image */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-teal-500/20 to-cyan-500/20 blur-2xl scale-110" />
            <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-[0_8px_60px_rgba(34,211,238,0.15)]">
              <img
                src={homepageImg}
                alt="MedConnect Healthcare Platform"
                className="w-full max-w-lg object-contain rounded-2xl"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Features ──────────────────────────────────────────────── */
function Features() {
  return (
    <section id="features" className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-teal-950/20 to-transparent pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 relative">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-white mb-4">
            Everything You Need in <span className="text-gradient-teal">One Platform</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            MedConnect bundles every healthcare workflow into a single, secure, role-based system.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <div key={i}
              className="glass rounded-2xl p-6 hover:border-cyan-400/30 hover:shadow-glow-sm transition-all duration-300 group cursor-default">
              <div className="text-3xl mb-4 group-hover:scale-110 transition-transform duration-300">{f.icon}</div>
              <h3 className="font-bold text-white mb-2 text-sm">{f.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Services ──────────────────────────────────────────────── */
function Services() {
  return (
    <section id="services" className="py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-white mb-4">
            Built for <span className="text-gradient-cyan">Every Role</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Tailored dashboards and tools for every participant in the healthcare system.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((s, i) => (
            <div key={i}
              className={`rounded-2xl p-6 bg-gradient-to-br ${s.accent} border backdrop-blur-sm hover:scale-105 transition-all duration-300`}>
              <div className={`w-12 h-12 rounded-xl ${s.iconBg} flex items-center justify-center text-2xl mb-4`}>
                {s.icon}
              </div>
              <h3 className="font-bold text-white mb-2">{s.title}</h3>
              <p className="text-slate-300 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── About ─────────────────────────────────────────────────── */
function About() {
  return (
    <section id="about" className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-r from-teal-950/30 via-transparent to-cyan-950/20 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center relative">
        <div>
          <h2 className="text-4xl font-black text-white mb-6">
            Why <span className="text-gradient-teal">MedConnect?</span>
          </h2>
          <p className="text-slate-300 text-lg leading-relaxed mb-6">
            Healthcare has long suffered from fragmented systems — paper records, disconnected portals, and
            manual workflows that slow down care delivery.
          </p>
          <p className="text-slate-300 text-lg leading-relaxed mb-10">
            MedConnect eliminates this fragmentation by providing one secure, centralized platform that
            connects hospitals, patients, doctors, labs, and pharmacies — with role-based access ensuring
            only authorized personnel see the right information.
          </p>

          <div className="grid grid-cols-2 gap-3">
            {aboutHighlights.map((h, i) => (
              <div key={i} className="flex items-center gap-3 glass rounded-xl px-4 py-3">
                <span className="text-xl">{h.icon}</span>
                <span className="text-sm text-slate-200 font-medium">{h.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { title: "Secure Healthcare Ecosystem", desc: "Unified platform connecting every healthcare stakeholder." },
            { title: "Privacy First Architecture", desc: "Role-based access with encrypted medical records." },
            { title: "Smart Workflow Automation", desc: "Appointments, labs, prescriptions and approvals streamlined." },
            { title: "Scalable SaaS Infrastructure", desc: "Designed to support multi-hospital expansion with centralized governance." },
          ].map((card, i) => (
            <div key={i} className="glass rounded-2xl p-6 hover:shadow-glow-sm hover:border-teal-500/30 transition-all flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-white mb-2 text-sm text-left">{card.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed text-left">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Contact ───────────────────────────────────────────────── */
function Contact() {
  const contacts = [
    { icon: "✉️", title: "Email", value: "support@medconnect.health", sub: "We reply within 24 hours" },
    { icon: "📞", title: "Phone", value: "+91 XXXXX XXXXX", sub: "Mon–Fri, 9am–6pm IST" },
    { icon: "💬", title: "Support", value: "help.medconnect.health", sub: "Live chat available 24/7" },
  ];
  return (
    <section id="contact" className="py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-white mb-4">Get in <span className="text-gradient-teal">Touch</span></h2>
          <p className="text-slate-400 text-lg">We're here to help you get the most out of MedConnect.</p>
        </div>
        <div className="grid sm:grid-cols-3 gap-5 max-w-3xl mx-auto">
          {contacts.map((c, i) => (
            <div key={i} className="glass rounded-2xl p-6 text-center hover:shadow-glow-sm hover:border-cyan-400/30 transition-all">
              <div className="text-3xl mb-3">{c.icon}</div>
              <h3 className="font-bold text-white mb-1">{c.title}</h3>
              <p className="text-cyan-400 text-sm font-medium mb-1">{c.value}</p>
              <p className="text-slate-500 text-xs">{c.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Footer ────────────────────────────────────────────────── */
function Footer({ scrollTo, navigate }) {
  return (
    <footer className="border-t border-white/5 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
                <span className="text-xs font-black text-white">M</span>
              </div>
              <span className="font-bold text-white">MedConnect</span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed">
              Unified healthcare platform connecting all stakeholders in one secure ecosystem.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Quick Links</h4>
            <ul className="space-y-2">
              {[["Home", "hero"], ["Features", "features"], ["Services", "services"], ["About", "about"]].map(([l, id]) => (
                <li key={id}><button onClick={() => scrollTo(id)} className="text-slate-500 hover:text-cyan-400 text-sm transition-colors">{l}</button></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Portal</h4>
            <ul className="space-y-2">
              {["Patients", "Doctors", "Admins", "Pharmacists", "Lab Techs"].map(l => (
                <li key={l}><span className="text-slate-500 text-sm">{l}</span></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm">Legal</h4>
            <ul className="space-y-2">
              {["Privacy Policy", "Terms of Use", "Cookie Policy", "HIPAA Compliance"].map(l => (
                <li key={l}><span className="text-slate-500 text-sm cursor-pointer hover:text-slate-300 transition-colors">{l}</span></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-600 text-sm">© 2026 MedConnect. All rights reserved.</p>
          <button onClick={() => navigate("/login")}
            className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors font-medium">
            Sign in to your portal →
          </button>
        </div>
      </div>
    </footer>
  );
}

/* ─── Home ──────────────────────────────────────────────────── */
export default function Home() {
  const navigate = useNavigate();
  const refs = {
    hero: useRef(null),
    features: useRef(null),
    services: useRef(null),
    about: useRef(null),
    contact: useRef(null),
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-brand-dark">
      <Navbar scrollTo={scrollTo} />
      <Hero scrollTo={scrollTo} navigate={navigate} />
      <Features />
      <Services />
      <About />
      <Contact />
      <Footer scrollTo={scrollTo} navigate={navigate} />
    </div>
  );
}
