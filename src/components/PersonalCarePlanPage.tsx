import React, { useMemo, useState } from "react";
import {
  Award,
  Check,
  CheckCircle2,
  Flame,
  Loader2,
  Sparkles,
  Trophy,
} from "lucide-react";
import type { HabitAssessment, HabitStreakState } from "../types/viora";

interface PersonalCarePlanPageProps {
  assessment: HabitAssessment;
  onSaveAssessment: (next: HabitAssessment) => void;
  checklist: string[];
  onUpdateChecklist: (items: string[]) => void;
  streakState: HabitStreakState;
  onUpdateStreakState: (next: HabitStreakState) => void;
}

const MILESTONES = [
  { days: 3, title: "Steady Starter", reward: "Built an initial 3-day care rhythm" },
  { days: 7, title: "Screen-Smart Week", reward: "One full week of daily eye protection" },
  { days: 14, title: "Clarity Builder", reward: "Two weeks of consistent vision habits" },
  { days: 30, title: "Eye-Care Champion", reward: "Monthly mastery of eye wellness" },
];

export const PersonalCarePlanPage: React.FC<PersonalCarePlanPageProps> = ({
  assessment,
  onSaveAssessment,
  checklist,
  onUpdateChecklist,
  streakState,
  onUpdateStreakState,
}) => {
  const [formState, setFormState] = useState<HabitAssessment>(assessment);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>("");
  const [dailyFocusTip, setDailyFocusTip] = useState<string>("");
  const [streakBannerMsg, setStreakBannerMsg] = useState<string>("");

  const todayIso = new Date().toISOString().slice(0, 10);

  const last7Days = useMemo(() => {
    const days: Array<{ iso: string; label: string; dayNum: string; isToday: boolean }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      days.push({
        iso,
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        dayNum: String(d.getDate()),
        isToday: i === 0,
      });
    }
    return days;
  }, []);

  const completedTodayCount = streakState.todayHabits.filter((h) => h.completed).length;

  const nextMilestone = useMemo(() => {
    return (
      MILESTONES.find((m) => m.days > streakState.currentStreak) ||
      MILESTONES[MILESTONES.length - 1]
    );
  }, [streakState.currentStreak]);

  const progressToMilestonePct = Math.min(
    100,
    Math.round((streakState.currentStreak / nextMilestone.days) * 100)
  );

  const handleSaveAnswers = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveAssessment(formState);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleGenerateSuggestions = async () => {
    setIsGenerating(true);
    setAiError("");

    try {
      const response = await fetch("/api/ai/care-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Unable to generate AI care suggestions.");
      }

      if (Array.isArray(data.suggestions) && data.suggestions.length > 0) {
        onUpdateChecklist(data.suggestions);
      }
      if (data.dailyFocusTip) {
        setDailyFocusTip(data.dailyFocusTip);
      }
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Could not reach Viora AI for care suggestions."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleTodayHabit = (habitId: string) => {
    onUpdateStreakState({
      ...streakState,
      todayHabits: streakState.todayHabits.map((h) =>
        h.id === habitId ? { ...h, completed: !h.completed } : h
      ),
    });
  };

  const handleLogDailyProgress = () => {
    const anyCompleted = streakState.todayHabits.some((h) => h.completed);
    const updatedHabits = anyCompleted
      ? streakState.todayHabits
      : streakState.todayHabits.map((h, idx) =>
          idx === 0 ? { ...h, completed: true } : h
        );

    if (streakState.todayCompleted) {
      onUpdateStreakState({
        ...streakState,
        todayHabits: updatedHabits,
      });
      setStreakBannerMsg(
        `Today's progress updated! Your ${streakState.currentStreak}-day streak is locked in.`
      );
      return;
    }

    const nextStreak = streakState.currentStreak + 1;
    const nextBest = Math.max(streakState.bestStreak, nextStreak);
    const updatedDates = streakState.completedDates.includes(todayIso)
      ? streakState.completedDates
      : [...streakState.completedDates, todayIso];

    onUpdateStreakState({
      ...streakState,
      currentStreak: nextStreak,
      bestStreak: nextBest,
      completedDates: updatedDates,
      todayCompleted: true,
      todayHabits: updatedHabits,
    });

    const reachedMilestone = MILESTONES.find((m) => m.days === nextStreak);
    setStreakBannerMsg(
      reachedMilestone
        ? `Milestone unlocked: ${reachedMilestone.title} (${nextStreak} days)! Come back tomorrow to keep growing.`
        : `Day ${nextStreak} complete! Check in tomorrow to protect your streak and reach ${nextMilestone.days} days.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Row: Assessment + Daily Care Checklist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Personal eye-habit assessment */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">
            Personal eye-habit assessment
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Your answers create a practical wellness checklist, not a medical treatment plan.
          </p>

          <form onSubmit={handleSaveAnswers} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Daily screen time
              </label>
              <select
                value={formState.dailyScreenTime}
                onChange={(e) =>
                  setFormState({ ...formState, dailyScreenTime: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none"
              >
                <option value="Under 2 hours">Under 2 hours</option>
                <option value="2-4 hours">2-4 hours</option>
                <option value="4-8 hours">4-8 hours</option>
                <option value="Over 8 hours">Over 8 hours</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Screen breaks
              </label>
              <select
                value={formState.screenBreaks}
                onChange={(e) =>
                  setFormState({ ...formState, screenBreaks: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none"
              >
                <option value="Every 20 minutes">Every 20 minutes</option>
                <option value="Hourly">Hourly</option>
                <option value="Rarely">Rarely</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Current discomfort
              </label>
              <select
                value={formState.currentDiscomfort}
                onChange={(e) =>
                  setFormState({ ...formState, currentDiscomfort: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none"
              >
                <option value="None">None</option>
                <option value="Dry / tired eyes">Dry / tired eyes</option>
                <option value="Mild headaches after screens">
                  Mild headaches after screens
                </option>
                <option value="Distance blur">Distance blur</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Outdoor time
              </label>
              <select
                value={formState.outdoorTime}
                onChange={(e) =>
                  setFormState({ ...formState, outdoorTime: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none"
              >
                <option value="Less than 1 hour">Less than 1 hour</option>
                <option value="1-2 hours">1-2 hours</option>
                <option value="More than 2 hours">More than 2 hours</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Do you use prescribed glasses?
              </label>
              <select
                value={formState.usesGlasses}
                onChange={(e) =>
                  setFormState({ ...formState, usesGlasses: e.target.value })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="Sometimes">Sometimes</option>
              </select>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                className="rounded-xl bg-[#5B35D5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4C28B8] transition-colors"
              >
                Save my answers
              </button>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" /> Saved
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Right: Your daily care checklist */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Your daily care checklist
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Based on your saved habits
            </p>

            <div className="mt-5 space-y-3">
              {checklist.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-4 py-3 text-sm text-slate-700 leading-relaxed"
                >
                  {item}
                </div>
              ))}
            </div>

            {dailyFocusTip && (
              <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50/60 px-4 py-3 text-xs text-[#4C28B8]">
                <strong>Today&apos;s AI focus:</strong> {dailyFocusTip}
              </div>
            )}

            {aiError && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
                {aiError}
              </div>
            )}
          </div>

          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={handleGenerateSuggestions}
              disabled={isGenerating}
              className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-[#F2ECFE] px-4 py-2.5 text-sm font-semibold text-[#4C28B8] hover:bg-[#E7DDFD] disabled:opacity-60 transition-colors"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating suggestions...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate AI care suggestions
                </>
              )}
            </button>
            <p className="text-xs leading-relaxed text-slate-500">
              VIORA cannot determine the cause of symptoms. Sudden vision loss, severe pain, eye injury or flashes/floaters require urgent medical attention.
            </p>
          </div>
        </section>
      </div>

      {/* Daily Eye-Habit Progress & Streak System */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5B35D5]">
              Daily Eye-Habit Streak Tracker
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900">
              Log your daily eye-care progress & keep your streak alive
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Checking in once a day builds lasting eye comfort and unlocks new care milestones.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#45209E] to-[#6338CE] px-4 py-3 text-white shadow-xs">
              <Flame className="h-6 w-6 text-amber-300 shrink-0" />
              <div>
                <p className="text-xl font-bold leading-none tabular-nums">
                  {streakState.currentStreak} Day{streakState.currentStreak === 1 ? "" : "s"}
                </p>
                <p className="mt-1 text-[11px] text-violet-100">Current streak</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-xl font-bold leading-none text-slate-900 tabular-nums">
                {streakState.bestStreak} Days
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Personal best</p>
            </div>
          </div>
        </div>

        {/* Tempting Daily Reminder / Motivation Prompt */}
        <div
          className={`rounded-xl border px-4 py-3.5 text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
            streakState.todayCompleted
              ? "border-emerald-200 bg-emerald-50/80 text-emerald-900"
              : "border-amber-200 bg-amber-50/80 text-amber-950"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {streakState.todayCompleted ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            ) : (
              <Flame className="h-5 w-5 text-amber-600 shrink-0" />
            )}
            <p className="font-medium">
              {streakBannerMsg
                ? streakBannerMsg
                : streakState.todayCompleted
                ? `Today's check-in is complete! Come back tomorrow to reach ${streakState.currentStreak + 1} days in a row.`
                : `Your ${streakState.currentStreak}-day streak is waiting! Log today's eye habits below to reach Day ${streakState.currentStreak + 1}.`}
            </p>
          </div>
          <span className="text-xs font-semibold whitespace-nowrap shrink-0">
            Next goal: {nextMilestone.title} ({streakState.currentStreak}/{nextMilestone.days} days)
          </span>
        </div>

        {/* 7-Day Streak Calendar Strip & Milestone Bar */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Last 7 days consistency
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                {completedTodayCount} of {streakState.todayHabits.length} habits checked today
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {last7Days.map((day) => {
                const done =
                  streakState.completedDates.includes(day.iso) ||
                  (day.isToday && streakState.todayCompleted);
                return (
                  <div
                    key={day.iso}
                    className={`flex flex-col items-center justify-center rounded-xl border py-2.5 px-1 text-center transition-colors ${
                      done
                        ? "border-[#5B35D5]/40 bg-[#F2ECFE] text-[#4C28B8]"
                        : day.isToday
                        ? "border-dashed border-amber-400 bg-amber-50/60 text-amber-900"
                        : "border-slate-200 bg-slate-50 text-slate-400"
                    }`}
                  >
                    <span className="text-[11px] font-semibold">{day.label}</span>
                    <span className="mt-1 flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold tabular-nums">
                      {done ? (
                        <Check className="h-4 w-4 text-[#5B35D5]" />
                      ) : (
                        day.dayNum
                      )}
                    </span>
                    <span className="mt-0.5 text-[10px] font-medium">
                      {done ? "Done" : day.isToday ? "Today" : "—"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Today's Interactive Habit Checkboxes */}
            <div className="pt-2 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900">
                Today&apos;s eye-habit progress
              </h3>
              {streakState.todayHabits.map((habit) => (
                <label
                  key={habit.id}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors ${
                    habit.completed
                      ? "border-violet-200 bg-[#FAF8FF]"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={habit.completed}
                      onChange={() => toggleTodayHabit(habit.id)}
                      className="h-4 w-4 rounded border-slate-300 text-[#5B35D5] focus:ring-[#5B35D5]"
                    />
                    <span className="min-w-0">
                      <span
                        className={`block text-sm font-semibold ${
                          habit.completed ? "text-[#4C28B8]" : "text-slate-800"
                        }`}
                      >
                        {habit.label}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {habit.target}
                      </span>
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-slate-400 shrink-0">
                    {habit.completed ? "Logged" : "Pending"}
                  </span>
                </label>
              ))}
            </div>

            {/* Eye comfort feeling & Submit Daily Progress */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="eye-feeling"
                  className="text-xs font-semibold text-slate-600 whitespace-nowrap"
                >
                  How did your eyes feel?
                </label>
                <select
                  id="eye-feeling"
                  value={streakState.todayFeelings}
                  onChange={(e) =>
                    onUpdateStreakState({
                      ...streakState,
                      todayFeelings: e.target.value,
                    })
                  }
                  className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-[#5B35D5] focus:outline-none"
                >
                  <option value="Fresh">Fresh & comfortable</option>
                  <option value="Slightly tired">Slightly tired</option>
                  <option value="Dry">Dry after screens</option>
                  <option value="Strained">Strained</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleLogDailyProgress}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5B35D5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4C28B8] transition-colors whitespace-nowrap"
              >
                <Flame className="h-4 w-4 text-amber-300" />
                {streakState.todayCompleted
                  ? "Update today's progress"
                  : `Complete Day ${streakState.currentStreak + 1} check-in`}
              </button>
            </div>
          </div>

          {/* Right Column: Streak Milestones */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Trophy className="h-4 w-4 text-[#5B35D5]" />
                Streak Milestones
              </h3>
              <span className="text-xs font-semibold text-[#5B35D5] tabular-nums">
                {progressToMilestonePct}% to next
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                style={{ width: `${progressToMilestonePct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#5B35D5] to-[#7C3AED] transition-all duration-300"
              />
            </div>

            <div className="space-y-2.5 pt-1">
              {MILESTONES.map((milestone) => {
                const unlocked = streakState.bestStreak >= milestone.days;
                return (
                  <div
                    key={milestone.days}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                      unlocked
                        ? "border-violet-200 bg-white"
                        : "border-slate-200/80 bg-white/50 opacity-75"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          unlocked
                            ? "bg-[#F2ECFE] text-[#5B35D5]"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <Award className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {milestone.days}-Day · {milestone.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {milestone.reward}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-semibold whitespace-nowrap ${
                        unlocked ? "text-emerald-600" : "text-slate-400"
                      }`}
                    >
                      {unlocked ? "Unlocked" : `${milestone.days}d goal`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
