import React, { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, Lock, ShieldCheck } from "lucide-react";
import type { PatientProfile } from "../types/viora";

interface HospitalAuthScreenProps {
  profile: PatientProfile;
  justLoggedOut: boolean;
  onLogin: (email: string, fullName?: string) => void;
}

export const HospitalAuthScreen: React.FC<HospitalAuthScreenProps> = ({
  profile,
  justLoggedOut,
  onLogin,
}) => {
  const [email, setEmail] = useState(profile.email || "mahashri142010@gmail.com");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("••••••••••••");
  const [error, setError] = useState("");
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [bgImgFailed, setBgImgFailed] = useState(false);

  const normalizedEmail = email.trim().toLowerCase();
  const isReturningPrevious =
    normalizedEmail === (profile.email || "").trim().toLowerCase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }
    setError("");
    onLogin(normalizedEmail, fullName.trim() || undefined);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#ECE8FA] px-4 py-10">
      {/* Hospital Atrium Background */}
      {!bgImgFailed && (
        <img
          src="/src/assets/images/hospital_eye_clinic_backdrop_1795930632230.jpg"
          alt="Modern ophthalmology hospital atrium"
          referrerPolicy="no-referrer"
          onError={() => setBgImgFailed(true)}
          className="fixed inset-0 h-full w-full object-cover"
        />
      )}
      <div className="fixed inset-0 bg-gradient-to-br from-[#230E57]/70 via-[#381B7A]/55 to-[#F4F2FC]/80 backdrop-blur-[3px]" />

      {/* Center Hospital Portal Sign-In Card */}
      <div className="relative z-10 grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/60 bg-white/95 shadow-2xl backdrop-blur-md lg:grid-cols-12">
        {/* Left Clinical Visual Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#2B1266] via-[#45209E] to-[#6338CE] p-8 text-white lg:col-span-6">
          {!heroImgFailed && (
            <img
              src="/src/assets/images/eye_care_hero_visual_1795930631619.jpg"
              alt="Modern ophthalmology clinic consultation room"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-luminosity"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#210C4F]/95 via-[#36167D]/80 to-[#4C24A8]/70" />

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#4C28B8] shadow-sm">
                <Eye className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xl font-bold leading-none tracking-tight">
                  viora.
                </p>
                <p className="mt-1 text-[10px] font-semibold tracking-[0.15em] text-violet-200 uppercase">
                  OPHTHALMOLOGY PATIENT PORTAL
                </p>
              </div>
            </div>

            <h1 className="mt-8 text-2xl sm:text-3xl font-bold leading-snug text-balance">
              Hospital-grade eye care, organized around you.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-violet-100/90">
              Review prescriptions in plain language, track vision measurements, maintain daily eye-care streaks, and consult Viora AI anytime.
            </p>
          </div>

          <div className="relative z-10 mt-8 space-y-2.5 border-t border-white/15 pt-5 text-xs text-violet-100">
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-violet-200 shrink-0" />
              Each email opens its own private patient profile &amp; records
            </p>
            <p className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-violet-200 shrink-0" />
              Connected with Viora Ophthalmology Care Team
            </p>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-6">
          {justLoggedOut && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              You have been signed out safely from your Viora session.
            </div>
          )}

          <h2 className="text-xl font-bold text-slate-900">
            Sign in to patient portal
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isReturningPrevious
              ? `Welcome back, ${profile.fullName || "Patient"}.`
              : "Signing in with another email opens a separate patient workspace."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Patient email address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none focus:ring-2 focus:ring-[#5B35D5]/20"
              />
            </div>

            {!isReturningPrevious && (
              <div>
                <label
                  htmlFor="login-name"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Full name (for new profile)
                </label>
                <input
                  id="login-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none focus:ring-2 focus:ring-[#5B35D5]/20"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Passcode
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none focus:ring-2 focus:ring-[#5B35D5]/20"
              />
            </div>

            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#5B35D5] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#4C28B8] transition-colors"
            >
              Sign in to Patient Workspace
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-[11px] leading-relaxed text-slate-400">
            VIORA is a personal eye-care companion and educational portal. For acute eye emergencies, please visit your nearest ophthalmology emergency clinic.
          </p>
        </div>
      </div>
    </div>
  );
};
