import { useCallback, useEffect, useState } from "react";
import { LogOut, Menu, Sparkles } from "lucide-react";
import { AiAssistantPage } from "./components/AiAssistantPage";
import { HospitalAuthScreen } from "./components/HospitalAuthScreen";
import { OverviewPage } from "./components/OverviewPage";
import { PersonalCarePlanPage } from "./components/PersonalCarePlanPage";
import { Sidebar } from "./components/Sidebar";
import { VisionScreeningPage } from "./components/VisionScreeningPage";
import {
  AppointmentsPage,
  CommunityPage,
  DailyWellnessPage,
  EyeRecordsPage,
  HelpCentrePage,
  MyProfilePage,
  MyProgressPage,
  ScreenBreakCoachPage,
  SettingsPage,
} from "./components/WorkspaceSubPages";
import {
  INITIAL_APPOINTMENTS,
  INITIAL_ASSESSMENT,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CHECKLIST,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_PROFILE,
  INITIAL_STREAK_STATE,
} from "./data/mockInitialData";
import type {
  AppointmentItem,
  ChatMessage,
  CommunityPost,
  ExtractedPrescription,
  EyeRecordItem,
  HabitAssessment,
  HabitStreakState,
  NavPageId,
  PatientProfile,
  VisionMeasurement,
  WellnessLogItem,
} from "./types/viora";

const PAGE_TITLES: Record<NavPageId, string> = {
  overview: "Overview",
  profile: "My profile",
  appointments: "Appointments",
  records: "Eye records",
  progress: "My progress",
  "ai-assistant": "AI eye assistant",
  "vision-screening": "Vision screening",
  "personal-care-plan": "Personal care plan",
  community: "Eye-care community",
  "screen-break": "Screen break coach",
  "daily-wellness": "Daily wellness",
  help: "Help centre",
  settings: "Settings",
};

const DEFAULT_EMAIL = INITIAL_PROFILE.email.toLowerCase();

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function userKey(email: string, field: string): string {
  return `viora_user_${email.trim().toLowerCase()}__${field}`;
}

function deriveNameFromEmail(email: string): string {
  const local = email.split("@")[0] || "Patient";
  const cleaned = local.replace(/[._-]+/g, " ").replace(/\d+/g, "").trim();
  if (!cleaned) return "Patient";
  return cleaned
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function buildDefaultsForEmail(email: string, providedName?: string) {
  const normalized = email.trim().toLowerCase();
  if (normalized === DEFAULT_EMAIL) {
    return {
      profile: INITIAL_PROFILE,
      appointments: INITIAL_APPOINTMENTS,
      records: [] as EyeRecordItem[],
      measurements: [] as VisionMeasurement[],
      wellnessLogs: [] as WellnessLogItem[],
      prescriptionHistory: [] as ExtractedPrescription[],
      assessment: INITIAL_ASSESSMENT,
      checklist: INITIAL_CHECKLIST,
      streakState: INITIAL_STREAK_STATE,
      chatMessages: INITIAL_CHAT_MESSAGES,
    };
  }

  return {
    profile: {
      fullName: providedName || deriveNameFromEmail(normalized),
      email: normalized,
      dateOfBirth: "",
      phoneNumber: "",
      city: "",
      eyeHistory: "",
    },
    appointments: [] as AppointmentItem[],
    records: [] as EyeRecordItem[],
    measurements: [] as VisionMeasurement[],
    wellnessLogs: [] as WellnessLogItem[],
    prescriptionHistory: [] as ExtractedPrescription[],
    assessment: {
      dailyScreenTime: "2-4 hours",
      screenBreaks: "Hourly",
      currentDiscomfort: "None",
      outdoorTime: "1-2 hours",
      usesGlasses: "No",
    },
    checklist: INITIAL_CHECKLIST,
    streakState: {
      ...INITIAL_STREAK_STATE,
      currentStreak: 0,
      bestStreak: 0,
      completedDates: [],
      todayCompleted: false,
      todayHabits: INITIAL_STREAK_STATE.todayHabits.map((h) => ({
        ...h,
        completed: false,
      })),
    },
    chatMessages: INITIAL_CHAT_MESSAGES,
  };
}

function loadUserWorkspace(email: string, providedName?: string) {
  const defaults = buildDefaultsForEmail(email, providedName);
  const existingProfile = loadStored<PatientProfile | null>(
    userKey(email, "profile"),
    null
  );

  return {
    profile: existingProfile
      ? {
          ...existingProfile,
          fullName: providedName || existingProfile.fullName,
          email: email.trim().toLowerCase(),
        }
      : defaults.profile,
    appointments: loadStored(userKey(email, "appointments"), defaults.appointments),
    records: loadStored(userKey(email, "records"), defaults.records),
    measurements: loadStored(userKey(email, "measurements"), defaults.measurements),
    wellnessLogs: loadStored(userKey(email, "wellness_logs"), defaults.wellnessLogs),
    prescriptionHistory: loadStored(
      userKey(email, "prescriptions"),
      defaults.prescriptionHistory
    ),
    assessment: loadStored(userKey(email, "assessment"), defaults.assessment),
    checklist: loadStored(userKey(email, "checklist"), defaults.checklist),
    streakState: loadStored(userKey(email, "streak"), defaults.streakState),
    chatMessages: loadStored(userKey(email, "chat"), defaults.chatMessages),
  };
}

export default function App() {
  const [currentEmail, setCurrentEmail] = useState<string>(() =>
    loadStored("viora_current_email", DEFAULT_EMAIL)
  );
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    loadStored("viora_authenticated", true)
  );
  const [justLoggedOut, setJustLoggedOut] = useState(false);
  const [hospitalBgFailed, setHospitalBgFailed] = useState(false);

  const [activePage, setActivePage] = useState<NavPageId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aiFocusTrigger, setAiFocusTrigger] = useState(0);

  const initialUser = loadUserWorkspace(currentEmail);

  const [profile, setProfile] = useState<PatientProfile>(initialUser.profile);
  const [appointments, setAppointments] = useState<AppointmentItem[]>(
    initialUser.appointments
  );
  const [records, setRecords] = useState<EyeRecordItem[]>(initialUser.records);
  const [measurements, setMeasurements] = useState<VisionMeasurement[]>(
    initialUser.measurements
  );
  const [wellnessLogs, setWellnessLogs] = useState<WellnessLogItem[]>(
    initialUser.wellnessLogs
  );
  const [prescriptionHistory, setPrescriptionHistory] = useState<
    ExtractedPrescription[]
  >(initialUser.prescriptionHistory);
  const [assessment, setAssessment] = useState<HabitAssessment>(
    initialUser.assessment
  );
  const [checklist, setChecklist] = useState<string[]>(initialUser.checklist);
  const [streakState, setStreakState] = useState<HabitStreakState>(
    initialUser.streakState
  );
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(() =>
    loadStored("viora_community", INITIAL_COMMUNITY_POSTS)
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(
    initialUser.chatMessages
  );

  useEffect(() => {
    localStorage.setItem("viora_current_email", JSON.stringify(currentEmail));
  }, [currentEmail]);
  useEffect(() => {
    localStorage.setItem(userKey(currentEmail, "profile"), JSON.stringify(profile));
  }, [currentEmail, profile]);
  useEffect(() => {
    localStorage.setItem(
      userKey(currentEmail, "appointments"),
      JSON.stringify(appointments)
    );
  }, [currentEmail, appointments]);
  useEffect(() => {
    localStorage.setItem(userKey(currentEmail, "records"), JSON.stringify(records));
  }, [currentEmail, records]);
  useEffect(() => {
    localStorage.setItem(
      userKey(currentEmail, "measurements"),
      JSON.stringify(measurements)
    );
  }, [currentEmail, measurements]);
  useEffect(() => {
    localStorage.setItem(
      userKey(currentEmail, "wellness_logs"),
      JSON.stringify(wellnessLogs)
    );
  }, [currentEmail, wellnessLogs]);
  useEffect(() => {
    localStorage.setItem(
      userKey(currentEmail, "prescriptions"),
      JSON.stringify(prescriptionHistory)
    );
  }, [currentEmail, prescriptionHistory]);
  useEffect(() => {
    localStorage.setItem(
      userKey(currentEmail, "assessment"),
      JSON.stringify(assessment)
    );
  }, [currentEmail, assessment]);
  useEffect(() => {
    localStorage.setItem(
      userKey(currentEmail, "checklist"),
      JSON.stringify(checklist)
    );
  }, [currentEmail, checklist]);
  useEffect(() => {
    localStorage.setItem(
      userKey(currentEmail, "streak"),
      JSON.stringify(streakState)
    );
  }, [currentEmail, streakState]);
  useEffect(() => {
    localStorage.setItem("viora_community", JSON.stringify(communityPosts));
  }, [communityPosts]);
  useEffect(() => {
    localStorage.setItem(
      userKey(currentEmail, "chat"),
      JSON.stringify(chatMessages)
    );
  }, [currentEmail, chatMessages]);

  const navigateTo = useCallback((page: NavPageId) => {
    setActivePage(page);
    if (page === "ai-assistant") {
      setAiFocusTrigger((n) => n + 1);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleAddMeasurement = useCallback(
    (m: Omit<VisionMeasurement, "id">) => {
      setMeasurements((prev) => [{ id: `meas-${Date.now()}`, ...m }, ...prev]);
    },
    []
  );

  const handleLogWellness = useCallback((type: WellnessLogItem["type"]) => {
    setWellnessLogs((prev) => [
      {
        id: `well-${Date.now()}`,
        type,
        timestamp: new Date().toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
  }, []);

  const handleResetData = () => {
    const defaults = buildDefaultsForEmail(currentEmail);
    setProfile(defaults.profile);
    setAppointments(defaults.appointments);
    setRecords(defaults.records);
    setMeasurements(defaults.measurements);
    setWellnessLogs(defaults.wellnessLogs);
    setPrescriptionHistory(defaults.prescriptionHistory);
    setAssessment(defaults.assessment);
    setChecklist(defaults.checklist);
    setStreakState(defaults.streakState);
    setChatMessages(defaults.chatMessages);
  };

  useEffect(() => {
    localStorage.setItem("viora_authenticated", JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
    setJustLoggedOut(true);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleLogin = useCallback((email: string, fullName?: string) => {
    const normalized = email.trim().toLowerCase();
    const loaded = loadUserWorkspace(normalized, fullName);
    setCurrentEmail(normalized);
    setProfile(loaded.profile);
    setAppointments(loaded.appointments);
    setRecords(loaded.records);
    setMeasurements(loaded.measurements);
    setWellnessLogs(loaded.wellnessLogs);
    setPrescriptionHistory(loaded.prescriptionHistory);
    setAssessment(loaded.assessment);
    setChecklist(loaded.checklist);
    setStreakState(loaded.streakState);
    setChatMessages(loaded.chatMessages);
    setIsAuthenticated(true);
    setJustLoggedOut(false);
    setActivePage("overview");
  }, []);

  const initialLetter = (profile.fullName.trim()[0] || "P").toUpperCase();

  if (!isAuthenticated) {
    return (
      <HospitalAuthScreen
        profile={profile}
        justLoggedOut={justLoggedOut}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <div className="relative flex min-h-screen bg-[#EFEFF7] text-slate-900">
      {/* Attractive Ophthalmology Hospital Atrium Backdrop */}
      {!hospitalBgFailed && (
        <img
          src="/src/assets/images/hospital_eye_clinic_backdrop_1795930632230.jpg"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setHospitalBgFailed(true)}
          className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover opacity-35"
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-br from-[#F7F7FC]/85 via-[#F4F2FB]/78 to-[#EAE4FA]/75 backdrop-blur-[2px]"
      />

      <div key={currentEmail} className="relative z-10 flex min-h-screen w-full">
        <Sidebar
          activePage={activePage}
          onNavigate={navigateTo}
          onLogout={handleLogout}
          profile={profile}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 py-3.5 backdrop-blur-md sm:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="text-xs text-slate-400">
                  Viora Eye Hospital · Patient portal / {PAGE_TITLES[activePage]}
                </p>
                <h1 className="truncate text-lg font-bold text-slate-900">
                  {PAGE_TITLES[activePage]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigateTo("profile")}
                className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1 pl-3.5 pr-1.5 hover:bg-slate-50 transition-colors shrink-0"
              >
                <span className="text-right hidden sm:block">
                  <span className="block text-xs font-bold leading-tight text-slate-900">
                    {profile.fullName || "Patient"}
                  </span>
                  <span className="block text-[11px] leading-tight text-slate-400">
                    Patient
                  </span>
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EDE7FE] text-xs font-bold text-[#4C28B8]">
                  {initialLetter}
                </span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log out</span>
              </button>
            </div>
          </header>

        {/* Main Content Viewport */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-8 pb-24">
          {activePage === "overview" && (
            <OverviewPage
              onNavigate={navigateTo}
              measurements={measurements}
              appointments={appointments}
              records={records}
              wellnessLogs={wellnessLogs}
              prescriptionHistory={prescriptionHistory}
              onSavePrescription={(rx) =>
                setPrescriptionHistory((prev) => [rx, ...prev])
              }
            />
          )}

          {activePage === "profile" && (
            <MyProfilePage profile={profile} onSave={setProfile} />
          )}

          {activePage === "appointments" && (
            <AppointmentsPage
              appointments={appointments}
              onBookAppointment={(item) =>
                setAppointments((prev) => [
                  { id: `appt-${Date.now()}`, status: "Requested", ...item },
                  ...prev,
                ])
              }
            />
          )}

          {activePage === "records" && (
            <EyeRecordsPage
              records={records}
              onAddRecord={(rec) => setRecords((prev) => [rec, ...prev])}
              onDeleteRecord={(id) =>
                setRecords((prev) => prev.filter((r) => r.id !== id))
              }
            />
          )}

          {activePage === "progress" && (
            <MyProgressPage
              measurements={measurements}
              onAddMeasurement={handleAddMeasurement}
              wellnessLogs={wellnessLogs}
              onLogWellness={handleLogWellness}
            />
          )}

          {activePage === "ai-assistant" && (
            <AiAssistantPage
              messages={chatMessages}
              onAddMessage={(msg) => setChatMessages((prev) => [...prev, msg])}
              profile={profile}
              focusTrigger={aiFocusTrigger}
            />
          )}

          {activePage === "vision-screening" && (
            <VisionScreeningPage
              onNavigate={navigateTo}
              onSaveMeasurement={handleAddMeasurement}
            />
          )}

          {activePage === "personal-care-plan" && (
            <PersonalCarePlanPage
              assessment={assessment}
              onSaveAssessment={setAssessment}
              checklist={checklist}
              onUpdateChecklist={setChecklist}
              streakState={streakState}
              onUpdateStreakState={setStreakState}
            />
          )}

          {activePage === "community" && (
            <CommunityPage
              posts={communityPosts}
              authorName={profile.fullName}
              onPublish={(content) =>
                setCommunityPosts((prev) => [
                  {
                    id: `post-${Date.now()}`,
                    author: profile.fullName || "Patient",
                    role: "VIORA Member",
                    createdAt: new Date().toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }),
                    content,
                    likes: 0,
                  },
                  ...prev,
                ])
              }
            />
          )}

          {activePage === "screen-break" && (
            <ScreenBreakCoachPage
              onLogBreak={() => handleLogWellness("Screen break")}
            />
          )}

          {activePage === "daily-wellness" && (
            <DailyWellnessPage onLogWellness={handleLogWellness} />
          )}

          {activePage === "help" && <HelpCentrePage />}

          {activePage === "settings" && (
            <SettingsPage onResetData={handleResetData} />
          )}

          <footer className="mt-10 pt-4 text-center text-[11px] text-slate-500">
            VIORA stores information you enter and provides general educational support. It is not a medical device or diagnostic service. Always consult a qualified eye-care professional for diagnosis and treatment.
          </footer>
        </main>
        </div>
      </div>

      {/* Bottom-Right Floating VIORA AI Icon Button */}
      {activePage !== "ai-assistant" && (
        <button
          type="button"
          onClick={() => navigateTo("ai-assistant")}
          aria-label="Open Viora AI assistant"
          title="Ask Viora AI"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4C28B8] to-[#6B42E8] px-4 py-3 text-white shadow-lg hover:scale-[1.03] hover:shadow-xl active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B35D5] focus-visible:ring-offset-2"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
            <Sparkles className="h-4 w-4 text-white" />
          </span>
          <span className="text-xs font-bold tracking-wide whitespace-nowrap pr-0.5">
            VIORA AI
          </span>
        </button>
      )}
    </div>
  );
}
