import React, { useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  FileSearch,
  FileText,
  Info,
  Loader2,
  Pill,
  Sparkles,
  Sun,
  Upload,
} from "lucide-react";
import { SAMPLE_PRESCRIPTION_TEXT } from "../data/mockInitialData";
import type {
  AppointmentItem,
  ExtractedPrescription,
  EyeRecordItem,
  NavPageId,
  VisionMeasurement,
  WellnessLogItem,
} from "../types/viora";

interface OverviewPageProps {
  onNavigate: (page: NavPageId) => void;
  measurements: VisionMeasurement[];
  appointments: AppointmentItem[];
  records: EyeRecordItem[];
  wellnessLogs: WellnessLogItem[];
  prescriptionHistory: ExtractedPrescription[];
  onSavePrescription: (item: ExtractedPrescription) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  onNavigate,
  measurements,
  appointments,
  records,
  wellnessLogs,
  prescriptionHistory,
  onSavePrescription,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>("");
  const [selectedImageBase64, setSelectedImageBase64] = useState<string>("");
  const [selectedMimeType, setSelectedMimeType] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [usingSample, setUsingSample] = useState<boolean>(false);

  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractError, setExtractError] = useState<string>("");
  const [extractedResult, setExtractedResult] = useState<ExtractedPrescription | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [showRawText, setShowRawText] = useState<boolean>(false);

  const latestMeasurement = measurements[0];
  const nextAppointment = appointments[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setExtractError("");
    if (!file) {
      setSelectedFileName("");
      setSelectedImageBase64("");
      setSelectedMimeType("");
      setPreviewUrl("");
      return;
    }

    setUsingSample(false);
    setSelectedFileName(file.name);
    setSelectedMimeType(file.type || "image/png");

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPreviewUrl(result);
      const base64Part = result.split(",")[1] || "";
      setSelectedImageBase64(base64Part);
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSample = () => {
    setExtractError("");
    setUsingSample(true);
    setSelectedFileName("Sample_Clinic_Prescription.png");
    setSelectedImageBase64("");
    setPreviewUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleExtractPrescription = async () => {
    if (!selectedImageBase64 && !usingSample) {
      setExtractError(
        "Please choose a prescription image first, or click 'Try sample prescription' to test right away."
      );
      return;
    }

    setIsExtracting(true);
    setExtractError("");

    try {
      const response = await fetch("/api/prescription/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          usingSample
            ? {
                fileName: "Sample_Clinic_Prescription.png",
                sampleText: SAMPLE_PRESCRIPTION_TEXT,
              }
            : {
                fileName: selectedFileName,
                imageBase64: selectedImageBase64,
                mimeType: selectedMimeType,
              }
        ),
      });

      const rawText = await response.text();
      let data: Record<string, any> = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error("Server returned an unexpected response.");
      }

      if (!response.ok) {
        const errMsg =
          typeof data.error === "string"
            ? data.error
            : data.error?.message || "Unable to extract prescription details.";
        throw new Error(errMsg);
      }

      const item: ExtractedPrescription = {
        id: `rx-${Date.now()}`,
        fileName: data.fileName || selectedFileName || "Prescription",
        extractedAt: data.extractedAt || new Date().toISOString(),
        patientName: data.patientName || "Not listed",
        doctorOrClinic: data.doctorOrClinic || "Not listed",
        prescriptionDate: data.prescriptionDate || "Not listed",
        recommendedLensType: data.recommendedLensType || "Not listed",
        pupillaryDistance: data.pupillaryDistance || "Not listed",
        plainLanguageSummary:
          data.plainLanguageSummary ||
          "Your prescription details have been organized below in plain language.",
        rightEye: data.rightEye || {
          sph: "Not listed",
          cyl: "Not listed",
          axis: "Not listed",
          add: "Not listed",
          visualAcuity: "Not listed",
          easyExplanation: "No right eye values were detected on this prescription.",
        },
        leftEye: data.leftEye || {
          sph: "Not listed",
          cyl: "Not listed",
          axis: "Not listed",
          add: "Not listed",
          visualAcuity: "Not listed",
          easyExplanation: "No left eye values were detected on this prescription.",
        },
        medications: Array.isArray(data.medications) ? data.medications : [],
        doctorAdvice: Array.isArray(data.doctorAdvice) ? data.doctorAdvice : [],
        followUpTiming: data.followUpTiming || "As advised by your eye-care specialist",
        rawExtractedText: data.rawExtractedText || "",
      };

      setExtractedResult(item);
      setShowRawText(false);
    } catch (err) {
      setExtractError(
        err instanceof Error
          ? err.message
          : "Something went wrong while reading the prescription."
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSaveToHistory = (item: ExtractedPrescription) => {
    if (savedIds[item.id]) return;
    onSavePrescription(item);
    setSavedIds((prev) => ({ ...prev, [item.id]: true }));
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner with Ophthalmology Clinic Visual */}
      <section className="relative overflow-hidden rounded-2xl bg-[#2E136D] p-6 sm:p-8 text-white shadow-md">
        <img
          src="/src/assets/images/eye_care_hero_visual_1795930631619.jpg"
          alt="Modern eye-care consultation suite"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#230E57]/95 via-[#3B1B8E]/90 to-[#5E35CA]/65" />

        <div className="relative z-10">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.12em] text-violet-200 uppercase">
            <Eye className="h-3.5 w-3.5" />
            VIORA EYE HOSPITAL · PERSONAL CARE PORTAL
          </p>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
            A clearer picture of your eye health.
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-[15px] leading-relaxed text-violet-100/95">
            Keep your eye-care journey organised, save your records and track your own measurements.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("appointments")}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#3C1B8E] shadow-xs hover:bg-violet-50 transition-colors whitespace-nowrap shrink-0"
            >
              Request an appointment
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("ai-assistant")}
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/25 transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-4 w-4" />
              Ask Viora AI
            </button>
          </div>
        </div>
      </section>

      {/* VIORA Smart Prescription Companion */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              VIORA Smart Prescription Companion
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Upload a prescription image to extract and translate every eye power, drop, and instruction into clear, everyday language.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSample}
            className="self-start rounded-lg border border-violet-200 bg-violet-50/70 px-3 py-1.5 text-xs font-semibold text-[#5B35D5] hover:bg-violet-100 transition-colors whitespace-nowrap shrink-0"
          >
            Try sample prescription
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors">
            <Upload className="h-4 w-4 text-slate-500" />
            <span>Choose file</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          <span className="text-sm text-slate-500 truncate max-w-[260px]">
            {selectedFileName || "No file chosen"}
          </span>

          <button
            type="button"
            onClick={handleExtractPrescription}
            disabled={isExtracting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5B35D5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4C28B8] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {isExtracting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Extracting details...
              </>
            ) : (
              <>
                <FileSearch className="h-4 w-4" />
                Extract prescription text
              </>
            )}
          </button>
        </div>

        {usingSample && (
          <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50/50 p-3.5 text-xs text-slate-700">
            <p className="font-semibold text-[#4C28B8]">Sample prescription ready:</p>
            <p className="mt-1 font-mono text-[11px] leading-relaxed text-slate-600 whitespace-pre-line">
              {SAMPLE_PRESCRIPTION_TEXT}
            </p>
          </div>
        )}

        {previewUrl && (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <img
              src={previewUrl}
              alt="Uploaded prescription preview"
              className="h-16 w-16 rounded-lg object-cover border border-slate-200"
            />
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">
                {selectedFileName}
              </p>
              <p className="text-xs text-slate-500">
                Ready to read and explain in plain language.
              </p>
            </div>
          </div>
        )}

        {extractError && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {extractError}
          </div>
        )}

        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Automated extraction is not a guarantee of accuracy. Patient confirmation records what you entered; it is not clinical validation. VIORA never prescribes, changes doses, or determines whether a medicine is appropriate. Ask your eye-care professional if any instruction is unclear.
        </p>

        {/* Extracted Plain-English Prescription Display */}
        {extractedResult && (
          <div className="mt-6 border-t border-slate-200 pt-6 space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5B35D5]">
                  Easy-to-Understand Prescription Breakdown
                </p>
                <h3 className="mt-0.5 text-base font-bold text-slate-900">
                  {extractedResult.fileName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => handleSaveToHistory(extractedResult)}
                disabled={Boolean(savedIds[extractedResult.id])}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-semibold text-[#4C28B8] hover:bg-violet-100 disabled:opacity-70 transition-colors whitespace-nowrap shrink-0"
              >
                {savedIds[extractedResult.id] ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Saved to history
                  </>
                ) : (
                  <>
                    <BookmarkCheck className="h-4 w-4" />
                    Save to prescription history
                  </>
                )}
              </button>
            </div>

            {/* Plain-Language Summary */}
            <div className="rounded-xl bg-[#F5F2FF] p-4 border border-violet-200/80">
              <p className="text-xs font-semibold text-[#4C28B8]">
                What this prescription means for you
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                {extractedResult.plainLanguageSummary}
              </p>
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium text-slate-500">Clinic / Doctor</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {extractedResult.doctorOrClinic}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium text-slate-500">Prescription Date</p>
                <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                  {extractedResult.prescriptionDate}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium text-slate-500">Recommended Lens</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {extractedResult.recommendedLensType}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3">
                <p className="text-[11px] font-medium text-slate-500">Pupillary Distance (PD)</p>
                <p className="mt-1 text-sm font-semibold text-slate-900 font-mono tabular-nums">
                  {extractedResult.pupillaryDistance}
                </p>
              </div>
            </div>

            {/* Right Eye & Left Eye Easy Cards */}
            <div className="grid gap-4 md:grid-cols-2">
              {[
                { label: "Right Eye (OD)", data: extractedResult.rightEye },
                { label: "Left Eye (OS)", data: extractedResult.leftEye },
              ].map((eye) => (
                <div
                  key={eye.label}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <h4 className="text-sm font-bold text-slate-900">{eye.label}</h4>
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      Vision (VA): {eye.data.visualAcuity || "Not listed"}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                    <div className="rounded-lg bg-slate-50 p-2">
                      <span className="block text-[10px] font-semibold text-slate-400">
                        SPH (Power)
                      </span>
                      <span className="mt-0.5 block font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {eye.data.sph || "—"}
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <span className="block text-[10px] font-semibold text-slate-400">
                        CYL (Curve)
                      </span>
                      <span className="mt-0.5 block font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {eye.data.cyl || "—"}
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <span className="block text-[10px] font-semibold text-slate-400">
                        AXIS (Angle)
                      </span>
                      <span className="mt-0.5 block font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {eye.data.axis || "—"}
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <span className="block text-[10px] font-semibold text-slate-400">
                        ADD (Reading)
                      </span>
                      <span className="mt-0.5 block font-mono text-sm font-bold text-slate-900 tabular-nums">
                        {eye.data.add || "—"}
                      </span>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-slate-800">In simple words: </span>
                    {eye.data.easyExplanation}
                  </p>
                </div>
              ))}
            </div>

            {/* Quick Terms Legend */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-xs text-slate-600 grid gap-2 sm:grid-cols-2">
              <p>
                <strong className="text-slate-800">SPH (Sphere):</strong> Minus (−) means nearsightedness (blurry distance); Plus (+) means farsightedness (blurry close-up).
              </p>
              <p>
                <strong className="text-slate-800">CYL & AXIS:</strong> Measures astigmatism (gentle uneven eye curve) and the exact angle your lens corrects it.
              </p>
            </div>

            {/* Eye Drops / Medicines */}
            {extractedResult.medications.length > 0 && (
              <div className="rounded-xl border border-slate-200 p-4">
                <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Pill className="h-4 w-4 text-[#5B35D5]" />
                  Prescribed Eye Drops & Medicines
                </h4>
                <div className="mt-3 space-y-3">
                  {extractedResult.medications.map((med, idx) => (
                    <div
                      key={`${med.name}-${idx}`}
                      className="rounded-lg border border-slate-100 bg-slate-50/70 p-3"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">{med.name}</p>
                        <p className="text-xs font-medium text-[#5B35D5]">
                          {med.dosageAndSchedule} · {med.duration}
                        </p>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        <span className="font-semibold text-slate-700">Why it is used: </span>
                        {med.plainPurpose}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Doctor Advice & Follow-up */}
            {(extractedResult.doctorAdvice.length > 0 || extractedResult.followUpTiming) && (
              <div className="rounded-xl border border-slate-200 p-4">
                <h4 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Info className="h-4 w-4 text-[#5B35D5]" />
                  Care Instructions & Next Check-Up
                </h4>
                {extractedResult.doctorAdvice.length > 0 && (
                  <ul className="mt-2.5 list-disc space-y-1 pl-5 text-sm text-slate-600">
                    {extractedResult.doctorAdvice.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                )}
                <p className="mt-3 text-xs font-medium text-slate-700">
                  Follow-up timing: <span className="font-semibold text-slate-900">{extractedResult.followUpTiming}</span>
                </p>
              </div>
            )}

            {/* Raw OCR Text Toggle */}
            {extractedResult.rawExtractedText && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowRawText((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  {showRawText ? (
                    <>
                      Hide raw extracted text <ChevronUp className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      View raw extracted text <ChevronDown className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
                {showRawText && (
                  <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-600">
                    {extractedResult.rawExtractedText}
                  </pre>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Prescription History */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900">Prescription History</h2>
        {prescriptionHistory.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No prescriptions saved yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {prescriptionHistory.map((rx) => (
              <div
                key={rx.id}
                className="flex flex-col gap-2 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {rx.doctorOrClinic !== "Not listed" ? rx.doctorOrClinic : rx.fileName}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                    {rx.prescriptionDate} · RE SPH {rx.rightEye.sph} · LE SPH {rx.leftEye.sph}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{rx.plainLanguageSummary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setExtractedResult(rx)}
                  className="self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#5B35D5] hover:bg-violet-50 whitespace-nowrap shrink-0"
                >
                  View breakdown
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4 Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Vision measurements</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F2ECFE] text-[#5B35D5]">
              <Activity className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {measurements.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Saved in your account</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Appointment requests</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Calendar className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {appointments.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Saved requests</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Uploaded reports</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <FileText className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {records.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Your private documents</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Wellness activities</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Sun className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {wellnessLogs.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Activities you logged</p>
        </div>
      </section>

      {/* Latest vision measurement & Next appointment */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Latest vision measurement
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              From the records you entered
            </p>
            {latestMeasurement ? (
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Right eye SPH</p>
                  <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                    {latestMeasurement.rightSph || "—"} D
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Left eye SPH</p>
                  <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums">
                    {latestMeasurement.leftSph || "—"} D
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-6 text-sm text-slate-500">
                No measurements saved yet. Add a record under My progress.
              </p>
            )}
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => onNavigate("progress")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B35D5] hover:underline"
            >
              Open my progress <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Next appointment
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Your next saved request
            </p>
            {nextAppointment ? (
              <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">
                    {nextAppointment.doctor}
                  </p>
                  <span className="text-xs font-semibold text-[#5B35D5]">
                    {nextAppointment.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {nextAppointment.specialty}
                </p>
                <p className="mt-2 text-sm font-medium text-slate-700 tabular-nums">
                  {nextAppointment.date} · {nextAppointment.time}
                </p>
              </div>
            ) : (
              <p className="mt-6 text-sm text-slate-500">
                No upcoming appointment requests.
              </p>
            )}
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => onNavigate("appointments")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5B35D5] hover:underline"
            >
              View appointments <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Quick Navigation Row */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            id: "records" as NavPageId,
            title: "Eye records",
            subtitle: "Upload and store your own reports",
            icon: FileText,
            iconBg: "bg-[#F2ECFE] text-[#5B35D5]",
          },
          {
            id: "progress" as NavPageId,
            title: "My progress",
            subtitle: "Record your own measurements",
            icon: Activity,
            iconBg: "bg-sky-50 text-sky-600",
          },
          {
            id: "appointments" as NavPageId,
            title: "Appointments",
            subtitle: "Send a visit request",
            icon: Calendar,
            iconBg: "bg-emerald-50 text-emerald-600",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-xs hover:border-violet-200 hover:bg-violet-50/20 transition-colors"
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-slate-900">
                  {card.title}
                </span>
                <span className="block text-xs text-slate-500 truncate">
                  {card.subtitle}
                </span>
              </span>
            </button>
          );
        })}
      </section>
    </div>
  );
};
