import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  RotateCcw,
  Ruler,
  Save,
  Sparkles,
} from "lucide-react";
import type { NavPageId, VisionMeasurement } from "../types/viora";

type EyeMode = "both" | "right" | "left";

interface ScreeningLine {
  lineNumber: number;
  letters: string;
  fontSizePx: number;
  letterSpacingClass: string;
  baseLogMarAt2m: number;
}

const SCREENING_LINES: ScreeningLine[] = [
  {
    lineNumber: 1,
    letters: "E",
    fontSizePx: 64,
    letterSpacingClass: "tracking-normal",
    baseLogMarAt2m: 0.9,
  },
  {
    lineNumber: 2,
    letters: "F P",
    fontSizePx: 46,
    letterSpacingClass: "tracking-[0.28em]",
    baseLogMarAt2m: 0.65,
  },
  {
    lineNumber: 3,
    letters: "T O Z",
    fontSizePx: 34,
    letterSpacingClass: "tracking-[0.24em]",
    baseLogMarAt2m: 0.42,
  },
  {
    lineNumber: 4,
    letters: "L P E D",
    fontSizePx: 24,
    letterSpacingClass: "tracking-[0.2em]",
    baseLogMarAt2m: 0.2,
  },
  {
    lineNumber: 5,
    letters: "P E C F D",
    fontSizePx: 16,
    letterSpacingClass: "tracking-[0.18em]",
    baseLogMarAt2m: 0.0,
  },
];

const DISTANCE_PRESETS = [
  { label: "30 cm", sub: "~1 ft (Very close)", cm: 30 },
  { label: "50 cm", sub: "~1.6 ft (Arm's length)", cm: 50 },
  { label: "100 cm", sub: "1 meter (3.3 ft)", cm: 100 },
  { label: "200 cm", sub: "2 meters (6.5 ft)", cm: 200 },
  { label: "300 cm", sub: "3 meters (10 ft)", cm: 300 },
  { label: "600 cm", sub: "6 meters (20 ft)", cm: 600 },
];

const EYE_EXERCISES = [
  {
    title: "20-20-20 Distance Focus Shift",
    duration: "20 seconds · Every 20 mins",
    steps:
      "Look away from your screen at an object at least 20 feet (6 meters) away for 20 seconds to relax focusing muscles.",
  },
  {
    title: "Near-to-Far Accommodation",
    duration: "10 cycles · Once daily",
    steps:
      "Hold your thumb 25 cm from your nose, focus on it for 3 seconds, then shift focus to a distant object across the room for 3 seconds.",
  },
  {
    title: "Warm Palming Relaxation",
    duration: "60 seconds · After screen work",
    steps:
      "Rub your palms together gently to warm them, close your eyes, and cup your palms lightly over your eyes without pressing.",
  },
  {
    title: "Conscious Blinking Reset",
    duration: "30 seconds · Hourly",
    steps:
      "Close your eyes gently, pause for 1 second, then open. Repeat 10 times to spread fresh tears evenly across the eye surface.",
  },
];

function normalizeLetters(val: string): string {
  return val.replace(/[^a-zA-Z]/g, "").toUpperCase();
}

function evaluateLineAccuracy(expected: string, entered: string): number {
  const target = normalizeLetters(expected);
  const input = normalizeLetters(entered);
  if (!target.length || !input.length) return 0;

  let matches = 0;
  for (let i = 0; i < target.length; i++) {
    if (input[i] === target[i]) {
      matches++;
    } else if (input.includes(target[i])) {
      matches += 0.6;
    }
  }
  return Math.min(1, matches / target.length);
}

interface EyePowerEstimate {
  diopters: number;
  formattedDiopters: string;
  smallestLineRead: number;
  estimatedAcuity: string;
  clarityNote: string;
}

function calculateEyePowerEstimate(
  responses: string[],
  distanceCm: number
): EyePowerEstimate {
  const safeDistanceM = Math.max(0.2, Math.min(8, distanceCm / 100));
  let smallestLine = 0;

  for (let i = 0; i < SCREENING_LINES.length; i++) {
    const acc = evaluateLineAccuracy(SCREENING_LINES[i].letters, responses[i] || "");
    if (acc >= 0.5) {
      smallestLine = i + 1;
    }
  }

  // Angular resolution adjustment relative to 2m baseline
  const distanceFactor = 2.0 / safeDistanceM;
  let rawDiopters = 0;
  let estimatedAcuity = "6/6 (20/20)";
  let clarityNote = "Clear letter recognition at this distance.";

  if (smallestLine === 5) {
    rawDiopters = safeDistanceM >= 1.5 ? 0 : safeDistanceM >= 0.8 ? -0.25 : -0.5;
    estimatedAcuity = safeDistanceM >= 1.5 ? "~6/6 (20/20)" : "~6/9 (20/30)";
    clarityNote =
      safeDistanceM >= 1.5
        ? "All 5 lines read clearly at a healthy viewing distance."
        : "All 5 lines read, though viewed from a close distance.";
  } else if (smallestLine === 4) {
    rawDiopters = -0.5 * Math.min(2.2, Math.max(0.7, distanceFactor));
    estimatedAcuity = "~6/12 (20/40)";
    clarityNote = "Read down to Line 4; finest line appeared slightly soft.";
  } else if (smallestLine === 3) {
    rawDiopters = -1.1 * Math.min(2.2, Math.max(0.8, distanceFactor));
    estimatedAcuity = "~6/18 (20/60)";
    clarityNote = "Read down to Line 3; noticeable blur on smaller lines.";
  } else if (smallestLine === 2) {
    rawDiopters = -1.85 * Math.min(2.1, Math.max(0.9, distanceFactor));
    estimatedAcuity = "~6/36 (20/120)";
    clarityNote = "Only the largest two lines were clear at this distance.";
  } else if (smallestLine === 1) {
    rawDiopters = -2.6 * Math.min(1.9, Math.max(0.95, distanceFactor));
    estimatedAcuity = "~6/60 (20/200)";
    clarityNote = "Only the top letter 'E' was clearly recognizable.";
  } else {
    rawDiopters = -3.75 * Math.min(1.6, Math.max(1.0, distanceFactor));
    estimatedAcuity = "Below 6/60";
    clarityNote = "Unable to clearly recognize letters on the chart.";
  }

  // Round to nearest 0.25 D step, clamp to realistic screening range
  const clamped = Math.max(-6.0, Math.min(0, rawDiopters));
  const rounded = Math.round(clamped * 4) / 4;
  const formattedDiopters =
    rounded === 0 ? "0.00 D" : `${rounded.toFixed(2)} D`;

  return {
    diopters: rounded,
    formattedDiopters,
    smallestLineRead: smallestLine,
    estimatedAcuity,
    clarityNote,
  };
}

interface VisionScreeningPageProps {
  onNavigate: (page: NavPageId) => void;
  onSaveMeasurement: (measurement: Omit<VisionMeasurement, "id">) => void;
}

export const VisionScreeningPage: React.FC<VisionScreeningPageProps> = ({
  onNavigate,
  onSaveMeasurement,
}) => {
  const [eyeMode, setEyeMode] = useState<EyeMode>("right");
  const [lineIndex, setLineIndex] = useState<number>(0);

  const [responsesByEye, setResponsesByEye] = useState<Record<EyeMode, string[]>>({
    both: ["", "", "", "", ""],
    right: ["", "", "", "", ""],
    left: ["", "", "", "", ""],
  });

  const [step, setStep] = useState<"letters" | "distance" | "results">("letters");
  const [distanceUnit, setDistanceUnit] = useState<"cm" | "ft">("cm");
  const [distanceCm, setDistanceCm] = useState<number>(100);
  const [savedToProgress, setSavedToProgress] = useState<boolean>(false);

  const currentLine = SCREENING_LINES[lineIndex];
  const currentAnswer = responsesByEye[eyeMode][lineIndex] || "";

  const hasDataForEye = (mode: EyeMode) =>
    responsesByEye[mode].some((entry) => entry.trim().length > 0);

  const updateCurrentAnswer = (value: string) => {
    setResponsesByEye((prev) => {
      const updated = [...prev[eyeMode]];
      updated[lineIndex] = value.toUpperCase();
      return { ...prev, [eyeMode]: updated };
    });
  };

  const handleNextLine = () => {
    if (lineIndex < SCREENING_LINES.length - 1) {
      setLineIndex((idx) => idx + 1);
      return;
    }

    // Finished line 5 for the current eye
    if (eyeMode === "right" && !hasDataForEye("left")) {
      setEyeMode("left");
      setLineIndex(0);
      return;
    }
    if (eyeMode === "left" && !hasDataForEye("right")) {
      setEyeMode("right");
      setLineIndex(0);
      return;
    }

    setStep("distance");
  };

  const handleSwitchEye = (nextMode: EyeMode) => {
    setEyeMode(nextMode);
    setLineIndex(0);
    setStep("letters");
  };

  const handleRestart = () => {
    setResponsesByEye({
      both: ["", "", "", "", ""],
      right: ["", "", "", "", ""],
      left: ["", "", "", "", ""],
    });
    setEyeMode("right");
    setLineIndex(0);
    setDistanceCm(100);
    setSavedToProgress(false);
    setStep("letters");
  };

  const rightEstimate = useMemo(() => {
    const source = hasDataForEye("right")
      ? responsesByEye.right
      : responsesByEye.both;
    return calculateEyePowerEstimate(source, distanceCm);
  }, [responsesByEye, distanceCm]);

  const leftEstimate = useMemo(() => {
    const source = hasDataForEye("left")
      ? responsesByEye.left
      : responsesByEye.both;
    return calculateEyePowerEstimate(source, distanceCm);
  }, [responsesByEye, distanceCm]);

  const worstPower = Math.min(rightEstimate.diopters, leftEstimate.diopters);
  const eyeDifference = Math.abs(rightEstimate.diopters - leftEstimate.diopters);

  const severityLevel: "mild" | "moderate" | "serious" = useMemo(() => {
    if (worstPower <= -2.25 || eyeDifference >= 1.0) {
      return "serious";
    }
    if (worstPower <= -1.0) {
      return "moderate";
    }
    return "mild";
  }, [worstPower, eyeDifference]);

  const handleSaveEstimate = () => {
    if (savedToProgress) return;
    onSaveMeasurement({
      date: new Date().toISOString().slice(0, 10),
      rightSph: rightEstimate.diopters.toFixed(2),
      leftSph: leftEstimate.diopters.toFixed(2),
      notes: `Self-check estimate at ${distanceCm} cm (RE ${rightEstimate.estimatedAcuity}, LE ${leftEstimate.estimatedAcuity})`,
    });
    setSavedToProgress(true);
  };

  return (
    <div className="space-y-5">
      {/* Important Disclaimer Banner */}
      <div className="rounded-2xl border border-[#E2D6FC] bg-[#F5F0FF] px-5 py-4 text-xs sm:text-sm leading-relaxed text-[#422096]">
        <strong>Important:</strong> This is an educational self-check, not a calibrated Snellen chart, eye-power measurement or diagnosis. Screen size, zoom, viewing distance and lighting affect results. Do not use it to decide whether you need glasses or treatment. Arrange a professional eye examination.
      </div>

      {/* Main Screening Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Guided letter-visibility self-check
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Cover one eye gently without pressing, then repeat with the other eye. Keep the screen at a comfortable fixed distance.
            </p>
          </div>
          {step !== "letters" && (
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart check
            </button>
          )}
        </div>

        {/* Eye Selector Tabs */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-2">
            {(
              [
                { id: "both", label: "Both eyes" },
                { id: "right", label: "Right eye" },
                { id: "left", label: "Left eye" },
              ] as const
            ).map((tab) => {
              const active = eyeMode === tab.id && step === "letters";
              const recorded = hasDataForEye(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSwitchEye(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-[#5B35D5] text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                  }`}
                >
                  <span>{tab.label}</span>
                  {recorded && (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${
                        active ? "text-violet-200" : "text-emerald-600"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {step === "letters" && (hasDataForEye("right") || hasDataForEye("left") || hasDataForEye("both")) && (
            <button
              type="button"
              onClick={() => setStep("distance")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-semibold text-[#4C28B8] hover:bg-violet-100 whitespace-nowrap shrink-0"
            >
              Skip to viewing distance <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* STEP 1: LETTER VISIBILITY */}
        {step === "letters" && (
          <div className="mt-5 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-[#FAFAFC] px-6 py-10 text-center">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
                {eyeMode === "right"
                  ? "RIGHT EYE (COVER LEFT)"
                  : eyeMode === "left"
                  ? "LEFT EYE (COVER RIGHT)"
                  : "BOTH EYES"}{" "}
                · LINE {currentLine.lineNumber} OF {SCREENING_LINES.length} · LETTERS GET SMALLER
              </p>

              <div className="mt-6 flex min-h-[96px] items-center justify-center">
                <span
                  style={{ fontSize: `${currentLine.fontSizePx}px` }}
                  className={`font-bold text-slate-900 select-none leading-none ${currentLine.letterSpacingClass}`}
                >
                  {currentLine.letters}
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="screening-letters-input"
                className="block text-sm font-medium text-slate-700"
              >
                Type the letters you can read
              </label>
              <input
                id="screening-letters-input"
                type="text"
                value={currentAnswer}
                onChange={(e) => updateCurrentAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleNextLine();
                  }
                }}
                placeholder="Enter letters in order (leave blank if blurry)"
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 uppercase tracking-wider focus:border-[#5B35D5] focus:outline-none focus:ring-2 focus:ring-[#5B35D5]/20"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={lineIndex === 0}
                onClick={() => setLineIndex((idx) => Math.max(0, idx - 1))}
                className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50 transition-colors"
              >
                Back
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    updateCurrentAnswer("");
                    handleNextLine();
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Too blurry to read
                </button>
                <button
                  type="button"
                  onClick={handleNextLine}
                  className="rounded-xl bg-[#5B35D5] px-5 py-2 text-sm font-semibold text-white hover:bg-[#4C28B8] transition-colors"
                >
                  {lineIndex < SCREENING_LINES.length - 1
                    ? "Next line"
                    : eyeMode === "right" && !hasDataForEye("left")
                    ? "Next: Test Left Eye"
                    : eyeMode === "left" && !hasDataForEye("right")
                    ? "Next: Test Right Eye"
                    : "Continue to Distance"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: ASK VIEWING DISTANCE */}
        {step === "distance" && (
          <div className="mt-6 rounded-2xl border border-violet-200 bg-[#FAF8FF] p-6 space-y-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5B35D5] text-white">
                <Ruler className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  From what distance did you read the letters?
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Viewing distance helps estimate your approximate right-eye and left-eye refractive power more realistically.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {DISTANCE_PRESETS.map((preset) => {
                const selected = distanceCm === preset.cm;
                return (
                  <button
                    key={preset.cm}
                    type="button"
                    onClick={() => setDistanceCm(preset.cm)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? "border-[#5B35D5] bg-[#EDE7FE]/70 text-[#3D1D8D]"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <p className="text-sm font-bold tabular-nums">{preset.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{preset.sub}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label
                  htmlFor="custom-distance"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Or enter exact distance
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id="custom-distance"
                    type="number"
                    min={20}
                    max={800}
                    value={
                      distanceUnit === "cm"
                        ? distanceCm
                        : Number((distanceCm / 30.48).toFixed(1))
                    }
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isFinite(val) || val <= 0) return;
                      setDistanceCm(
                        distanceUnit === "cm"
                          ? Math.round(val)
                          : Math.round(val * 30.48)
                      );
                    }}
                    className="w-28 rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-semibold text-slate-900 tabular-nums focus:border-[#5B35D5] focus:outline-none"
                  />
                  <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setDistanceUnit("cm")}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        distanceUnit === "cm"
                          ? "bg-[#5B35D5] text-white"
                          : "text-slate-600"
                      }`}
                    >
                      cm
                    </button>
                    <button
                      type="button"
                      onClick={() => setDistanceUnit("ft")}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        distanceUnit === "ft"
                          ? "bg-[#5B35D5] text-white"
                          : "text-slate-600"
                      }`}
                    >
                      ft
                    </button>
                  </div>
                </div>
              </div>

              <div className="ml-auto flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep("letters")}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Back to letters
                </button>
                <button
                  type="button"
                  onClick={() => setStep("results")}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#5B35D5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4C28B8] transition-colors"
                >
                  Calculate approximate eye power
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: APPROXIMATE EYE POWERS + EXERCISES OR SERIOUS CARE GUIDANCE */}
        {step === "results" && (
          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5B35D5]">
                  Educational Screening Estimate · Distance: {distanceCm} cm ({(distanceCm / 100).toFixed(2)} m)
                </p>
                <h3 className="mt-0.5 text-lg font-bold text-slate-900">
                  Approximate Right & Left Eye Power
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep("distance")}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Change distance
                </button>
                <button
                  type="button"
                  onClick={handleSaveEstimate}
                  disabled={savedToProgress}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#5B35D5] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4C28B8] disabled:opacity-70"
                >
                  {savedToProgress ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Saved to My Progress
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      Save estimate to My Progress
                    </>
                  )}
                </button>
              </div>
            </div>

            {!hasDataForEye("right") && !hasDataForEye("left") && hasDataForEye("both") && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                You entered letters under <strong>Both eyes</strong>. Both eye cards below use that shared check. For separate Right & Left eye estimates, test each eye individually using the tabs above.
              </div>
            )}

            {/* Right & Left Eye Power Cards */}
            <div className="grid gap-4 md:grid-cols-2">
              {[
                { label: "Right Eye (OD)", est: rightEstimate },
                { label: "Left Eye (OS)", est: leftEstimate },
              ].map((eye) => (
                <div
                  key={eye.label}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-900">
                      <Eye className="h-4 w-4 text-[#5B35D5]" />
                      {eye.label}
                    </span>
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      Est. Acuity: {eye.est.estimatedAcuity}
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="font-mono text-3xl font-bold text-[#3D1D8D] tabular-nums">
                      {eye.est.formattedDiopters}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Approx. SPH (educational)
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    Smallest line read: <strong>{eye.est.smallestLineRead > 0 ? `Line ${eye.est.smallestLineRead} of 5` : "None"}</strong>. {eye.est.clarityNote}
                  </p>
                </div>
              ))}
            </div>

            {/* Severity-based Recommendations */}
            {severityLevel === "serious" ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
                    <AlertTriangle className="h-5 w-5" />
                  </span>
                  <div>
                    <h4 className="text-base font-bold text-rose-950">
                      Priority Eye Examination Recommended — Do Not Rely on Eye Exercises Alone
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-rose-900">
                      {eyeDifference >= 1.0
                        ? "Your self-check shows a noticeable difference between your right and left eyes, "
                        : "Your self-check suggests significant distance blur "}
                      (estimated worst eye: <strong className="font-mono">{worstPower.toFixed(2)} D</strong>). Eye exercises cannot correct moderate-to-high refractive errors or unequal eye power.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-rose-200/80 bg-white p-4 space-y-2 text-sm text-slate-700">
                  <p className="font-bold text-slate-900">Recommended next steps:</p>
                  <ul className="list-disc space-y-1.5 pl-5 text-xs sm:text-sm">
                    <li>
                      Schedule a comprehensive dilated eye exam with an optometrist or ophthalmologist to measure your exact lens prescription and check retinal health.
                    </li>
                    <li>
                      Avoid night driving or high-precision tasks without verified corrective lenses if distance vision feels blurry.
                    </li>
                    <li>
                      <strong>Seek urgent medical care immediately</strong> if this blur appeared suddenly or is accompanied by eye pain, flashes of light, new dark floaters, halos, or double vision.
                    </li>
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate("appointments")}
                    className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 transition-colors"
                  >
                    Book an Eye Exam Now <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate("ai-assistant")}
                    className="inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-2.5 text-sm font-semibold text-rose-800 hover:bg-rose-50 transition-colors"
                  >
                    <Sparkles className="h-4 w-4" />
                    Ask Viora AI about these results
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h4 className="text-base font-bold text-slate-900">
                      {severityLevel === "moderate"
                        ? "Suggested Relaxation Exercises & Routine Eye Check-Up"
                        : "Suggested Daily Eye-Comfort Exercises"}
                    </h4>
                    <p className="mt-1 text-sm text-slate-500">
                      {severityLevel === "moderate"
                        ? "Your estimate suggests mild-to-moderate blur. Comfort exercises help reduce eye fatigue, and a routine optometrist visit is recommended to check whether updated glasses would help."
                        : "Your letter visibility looks close to the clear range. These gentle focus and tear-film exercises help relieve daily screen fatigue."}
                    </p>
                  </div>
                  {severityLevel === "moderate" && (
                    <button
                      type="button"
                      onClick={() => onNavigate("appointments")}
                      className="self-start rounded-xl bg-[#5B35D5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4C28B8] whitespace-nowrap shrink-0"
                    >
                      Schedule routine check-up
                    </button>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {EYE_EXERCISES.map((ex) => (
                    <div
                      key={ex.title}
                      className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-bold text-slate-900">{ex.title}</p>
                        <span className="text-[11px] font-semibold text-[#5B35D5] whitespace-nowrap">
                          {ex.duration}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {ex.steps}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
