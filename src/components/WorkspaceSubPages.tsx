import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileText,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  AppointmentItem,
  CommunityPost,
  EyeRecordItem,
  PatientProfile,
  VisionMeasurement,
  WellnessLogItem,
} from "../types/viora";

/* ---------------- MY PROFILE ---------------- */
export const MyProfilePage: React.FC<{
  profile: PatientProfile;
  onSave: (next: PatientProfile) => void;
}> = ({ profile, onSave }) => {
  const [form, setForm] = useState<PatientProfile>(profile);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <section className="max-w-3xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <h2 className="text-lg font-bold text-slate-900">My profile</h2>
      <p className="mt-1 text-sm text-slate-500">
        Your details are saved to your VIORA account.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Full name
            </label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Email address
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Date of birth
            </label>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Phone number
            </label>
            <input
              type="tel"
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 tabular-nums focus:border-[#5B35D5] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">City</label>
          <input
            type="text"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Eye history / notes
          </label>
          <textarea
            rows={4}
            value={form.eyeHistory}
            onChange={(e) => setForm({ ...form, eyeHistory: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-xl bg-[#5B35D5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4C28B8] transition-colors"
          >
            Save profile
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Profile saved
            </span>
          )}
        </div>
      </form>
    </section>
  );
};

/* ---------------- APPOINTMENTS ---------------- */
export const AppointmentsPage: React.FC<{
  appointments: AppointmentItem[];
  onBookAppointment: (item: Omit<AppointmentItem, "id" | "status">) => void;
}> = ({ appointments, onBookAppointment }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [doctor, setDoctor] = useState("Ms. Sita");
  const [date, setDate] = useState("2026-12-05");
  const [time, setTime] = useState("10:30 AM");
  const [notes, setNotes] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-GB",
      { day: "2-digit", month: "short", year: "numeric" }
    );
    onBookAppointment({
      doctor: doctor.trim() || "Optometry Care Team",
      specialty: "Eye-care professional",
      date: formattedDate,
      time,
      notes,
    });
    setModalOpen(false);
    setNotes("");
  };

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Your appointments
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Keep track of upcoming visits and requests.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B35D5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4C28B8] transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" /> Book appointment
          </button>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((appt) => (
                <tr key={appt.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">{appt.doctor}</p>
                    <p className="text-xs text-slate-500">{appt.specialty}</p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                    {appt.date}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 tabular-nums">
                    {appt.time}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-semibold text-[#5B35D5]">
                      {appt.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Requests are stored in your VIORA account. Submission does not confirm a hospital booking.
        </p>
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Request an eye-care appointment
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Preferred doctor / specialist
                </label>
                <input
                  type="text"
                  value={doctor}
                  onChange={(e) => setDoctor(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Preferred date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Preferred time
                  </label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option>09:30 AM</option>
                    <option>10:30 AM</option>
                    <option>12:00 PM</option>
                    <option>03:30 PM</option>
                    <option>05:00 PM</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Reason for visit
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Blurred distance vision, eye power check"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#5B35D5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4C28B8]"
                >
                  Submit request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------- EYE RECORDS ---------------- */
export const EyeRecordsPage: React.FC<{
  records: EyeRecordItem[];
  onAddRecord: (item: EyeRecordItem) => void;
  onDeleteRecord: (id: string) => void;
}> = ({ records, onAddRecord, onDeleteRecord }) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel =
      sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;

    onAddRecord({
      id: `rec-${Date.now()}`,
      name: file.name,
      type: file.type || "Document",
      sizeLabel,
      uploadedAt: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    });
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Your eye-care records
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Private reports uploaded by you are stored against your account.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#5B35D5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4C28B8] transition-colors">
          <Upload className="h-4 w-4" />
          Upload report
          <input
            ref={inputRef}
            type="file"
            accept="image/*,.pdf"
            onChange={handleUpload}
            className="sr-only"
          />
        </label>
      </div>

      {records.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 py-14 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            No documents uploaded yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Upload a PDF or image of your eye care report (maximum 10 MB).
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-2.5">
          {records.map((rec) => (
            <div
              key={rec.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="h-5 w-5 text-[#5B35D5] shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {rec.name}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {rec.sizeLabel} · Uploaded {rec.uploadedAt}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDeleteRecord(rec.id)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                aria-label="Remove document"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="mt-4 text-xs text-slate-400">
        Keep uploads private. Only the signed-in account that uploaded a document can retrieve it.
      </p>
    </section>
  );
};

/* ---------------- MY PROGRESS ---------------- */
export const MyProgressPage: React.FC<{
  measurements: VisionMeasurement[];
  onAddMeasurement: (m: Omit<VisionMeasurement, "id">) => void;
  wellnessLogs: WellnessLogItem[];
  onLogWellness: (type: WellnessLogItem["type"]) => void;
}> = ({ measurements, onAddMeasurement, wellnessLogs, onLogWellness }) => {
  const [recordDate, setRecordDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [rightSph, setRightSph] = useState("");
  const [leftSph, setLeftSph] = useState("");
  const [notes, setNotes] = useState("");
  const [savedFlag, setSavedFlag] = useState(false);

  const latest = measurements[0];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rightSph.trim() && !leftSph.trim()) return;
    onAddMeasurement({
      date: recordDate,
      rightSph: rightSph.trim() || "0.00",
      leftSph: leftSph.trim() || "0.00",
      notes: notes.trim(),
    });
    setRightSph("");
    setLeftSph("");
    setNotes("");
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2500);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">Your vision journey</h2>
        <p className="mt-1 text-sm text-slate-500">
          Values you enter are shown. These values are not a diagnostic.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-xs font-medium text-slate-500">
              Latest recorded · Right eye
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {latest ? `${latest.rightSph} D SPH` : "— D SPH"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {latest ? `Recorded ${latest.date}` : "No measurements recorded"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-xs font-medium text-slate-500">
              Latest recorded · Left eye
            </p>
            <p className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {latest ? `${latest.leftSph} D SPH` : "— D SPH"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {latest ? `Recorded ${latest.date}` : "No measurements recorded"}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h3 className="text-base font-bold text-slate-900">
          Add a vision measurement
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Enter values from a prescription or examination record.
        </p>

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Record date
              </label>
              <input
                type="date"
                value={recordDate}
                onChange={(e) => setRecordDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Right eye SPH
              </label>
              <input
                type="text"
                value={rightSph}
                onChange={(e) => setRightSph(e.target.value)}
                placeholder="e.g. -1.50"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Left eye SPH
              </label>
              <input
                type="text"
                value={leftSph}
                onChange={(e) => setLeftSph(e.target.value)}
                placeholder="e.g. -1.25"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="rounded-xl bg-[#5B35D5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4C28B8]"
            >
              Save measurement
            </button>
            {savedFlag && (
              <span className="text-xs font-semibold text-emerald-700">
                Measurement saved
              </span>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h3 className="text-base font-bold text-slate-900">
          Wellness activity log
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Record general self-care activities; this does not measure or improve prescription power.
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          {(
            [
              "Screen break",
              "Outdoor break",
              "Eye care appointment",
              "Rest / sleep",
            ] as const
          ).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onLogWellness(type)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:border-violet-200 hover:bg-[#F2ECFE] hover:text-[#4C28B8] transition-colors"
            >
              + {type}
            </button>
          ))}
        </div>

        {wellnessLogs.length > 0 && (
          <div className="mt-4 space-y-2">
            {wellnessLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 text-xs"
              >
                <span className="font-semibold text-slate-800">{log.type}</span>
                <span className="text-slate-500 tabular-nums">{log.timestamp}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

/* ---------------- EYE-CARE COMMUNITY ---------------- */
export const CommunityPage: React.FC<{
  posts: CommunityPost[];
  authorName: string;
  onPublish: (content: string) => void;
}> = ({ posts, authorName, onPublish }) => {
  const [draft, setDraft] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onPublish(draft.trim());
    setDraft("");
  };

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">VIORA community</h2>
        <p className="mt-1 text-sm text-slate-500">
          Share encouragement and general eye-care experiences. Avoid posting personal medical records or contact details.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <textarea
            rows={4}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Share a positive habit or ask the community a general question..."
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Posts are visible to signed-in VIORA members as {authorName || "Patient"}.
            </span>
            <button
              type="submit"
              disabled={!draft.trim()}
              className="rounded-xl bg-[#5B35D5] px-5 py-2 text-sm font-semibold text-white hover:bg-[#4C28B8] disabled:opacity-50"
            >
              Publish post
            </button>
          </div>
        </form>
      </section>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white py-12 text-center text-sm text-slate-500">
          Be the first to share a supportive message.
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-bold text-slate-900">{post.author}</span>
                <span className="tabular-nums">{post.createdAt}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {post.content}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

/* ---------------- SCREEN BREAK COACH ---------------- */
export const ScreenBreakCoachPage: React.FC<{
  onLogBreak: () => void;
}> = ({ onLogBreak }) => {
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [running, setRunning] = useState(false);
  const [breaksCount, setBreaksCount] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setBreaksCount((c) => c + 1);
          onLogBreak();
          return 20 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, onLogBreak]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-xs">
      <h2 className="text-lg font-bold text-slate-900">
        20-20-20 screen break coach
      </h2>
      <p className="mt-1.5 text-sm text-slate-500">
        Every 20 minutes, take a 20-second break and look at something around 20 feet away. This is a comfort reminder, not a vision test.
      </p>

      <div className="mt-8 font-mono text-5xl sm:text-6xl font-bold text-[#3D1D8D] tabular-nums">
        {mins}:{secs}
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5B35D5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4C28B8]"
        >
          {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {running ? "Pause timer" : "Start timer"}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(20 * 60);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"
        >
          <RotateCcw className="h-4 w-4" /> Reset
        </button>
        <button
          type="button"
          onClick={() => {
            setBreaksCount((c) => c + 1);
            setSecondsLeft(20 * 60);
            onLogBreak();
          }}
          className="rounded-xl border border-violet-200 bg-[#F2ECFE] px-4 py-2.5 text-sm font-semibold text-[#4C28B8] hover:bg-[#E7DDFD]"
        >
          I took a break
        </button>
      </div>

      <p className="mt-5 text-xs text-slate-500 tabular-nums">
        Breaks completed this session: <strong>{breaksCount}</strong>
      </p>
      <p className="mt-2 text-[11px] text-slate-400">
        This browser timer runs only while this page is open. It does not monitor blinking or run in the background.
      </p>
    </section>
  );
};

/* ---------------- DAILY WELLNESS ---------------- */
export const DailyWellnessPage: React.FC<{
  onLogWellness: (type: WellnessLogItem["type"]) => void;
}> = ({ onLogWellness }) => {
  const [mode, setMode] = useState<"Breathing" | "Quiet rest">("Breathing");
  const [relaxSeconds, setRelaxSeconds] = useState(120);
  const [relaxRunning, setRelaxRunning] = useState(false);
  const [completedHabits, setCompletedHabits] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!relaxRunning) return;
    const t = setInterval(() => {
      setRelaxSeconds((prev) => {
        if (prev <= 1) {
          setRelaxRunning(false);
          return 120;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [relaxRunning]);

  const mins = String(Math.floor(relaxSeconds / 60)).padStart(2, "0");
  const secs = String(relaxSeconds % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">Daily wellness studio</h2>
        <p className="mt-1 text-sm text-slate-500">
          Small habits that support general wellbeing. They do not treat eye conditions or change prescription power.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">
            <h3 className="text-sm font-bold text-slate-900">
              Food for general eye health
            </h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
              <li>Include leafy greens such as spinach in a balanced diet.</li>
              <li>Choose colourful vegetables such as carrots and sweet potatoes.</li>
              <li>Include sources of omega-3 fats such as fish, if part of your diet.</li>
              <li>Nuts, eggs and fruit can contribute useful nutrients.</li>
              <li>Drink water regularly and follow your clinician&apos;s dietary advice.</li>
            </ul>
            <p className="mt-3 text-[11px] text-slate-400">
              No food can replace glasses or reverse refractive error.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Guided relaxation
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Sit comfortably, relax your shoulders and breathe gently. Never force or hold your breath.
              </p>

              <div className="mt-4 flex gap-2">
                {(["Breathing", "Quiet rest"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setMode(tab)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
                      mode === tab
                        ? "bg-[#5B35D5] text-white"
                        : "bg-white border border-slate-200 text-slate-700"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="my-6 text-center">
              <div className="font-mono text-4xl font-bold text-[#3D1D8D] tabular-nums">
                {mins}:{secs}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                2-minute {mode.toLowerCase()} session
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRelaxRunning((r) => !r)}
                className="flex-1 rounded-xl bg-[#5B35D5] py-2.5 text-sm font-semibold text-white hover:bg-[#4C28B8]"
              >
                {relaxRunning ? "Pause" : "Start"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRelaxRunning(false);
                  setRelaxSeconds(120);
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h3 className="text-base font-bold text-slate-900">
          Simple daily habits
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              title: "Screen break",
              subtitle: "Look away from screens regularly.",
              logType: "Screen break" as const,
            },
            {
              title: "Outdoor break",
              subtitle: "Spend safe time outdoors.",
              logType: "Outdoor break" as const,
            },
            {
              title: "Mindful rest",
              subtitle: "Pause and relax.",
              logType: "Rest / sleep" as const,
            },
          ].map((item) => {
            const done = Boolean(completedHabits[item.title]);
            return (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4"
              >
                <p className="text-sm font-bold text-slate-900">{item.title}</p>
                <p className="mt-1 text-xs text-slate-500">{item.subtitle}</p>
                <button
                  type="button"
                  onClick={() => {
                    if (!done) onLogWellness(item.logType);
                    setCompletedHabits((prev) => ({
                      ...prev,
                      [item.title]: true,
                    }));
                  }}
                  className={`mt-3 text-xs font-semibold ${
                    done ? "text-emerald-700" : "text-[#5B35D5] hover:underline"
                  }`}
                >
                  {done ? "Completed today" : "Mark completed"}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

/* ---------------- HELP CENTRE & SETTINGS ---------------- */
export const HelpCentrePage: React.FC = () => (
  <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
    <h2 className="text-lg font-bold text-slate-900">Help centre</h2>
    <p className="text-sm text-slate-600">
      Viora helps you organize prescriptions, track daily eye habits, run educational vision checks, and prepare questions for your optometrist.
    </p>
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="text-sm font-bold text-slate-900">
          Understanding prescription numbers
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Upload any prescription on Overview and click Extract prescription text to see SPH, CYL, AXIS, and medicines explained in simple words.
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="text-sm font-bold text-slate-900">
          When to seek urgent eye care
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-600">
          Sudden vision loss, flashes of light, new floaters, eye trauma, or severe pain require immediate evaluation by an ophthalmologist or emergency clinic.
        </p>
      </div>
    </div>
  </section>
);

export const SettingsPage: React.FC<{ onResetData: () => void }> = ({
  onResetData,
}) => (
  <section className="max-w-2xl rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F2ECFE] text-[#5B35D5]">
        <Eye className="h-5 w-5" />
      </span>
      <div>
        <h2 className="text-lg font-bold text-slate-900">Portal settings</h2>
        <p className="text-xs text-slate-500">
          Manage your local browser workspace preferences.
        </p>
      </div>
    </div>
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-semibold text-slate-900">
          Reset saved workspace data
        </p>
        <p className="text-xs text-slate-500">
          Restores default sample profile, appointments, and streak progress.
        </p>
      </div>
      <button
        type="button"
        onClick={onResetData}
        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 whitespace-nowrap"
      >
        Reset defaults
      </button>
    </div>
  </section>
);
