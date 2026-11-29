import type {
  AppointmentItem,
  ChatMessage,
  CommunityPost,
  HabitAssessment,
  HabitStreakState,
  PatientProfile,
} from "../types/viora";

function formatDateOffset(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export const INITIAL_PROFILE: PatientProfile = {
  fullName: "Mahashri",
  email: "mahashri142010@gmail.com",
  dateOfBirth: "",
  phoneNumber: "9840842164",
  city: "Tuticorin",
  eyeHistory: "Cannot see things clearly from distance",
};

export const INITIAL_APPOINTMENTS: AppointmentItem[] = [
  {
    id: "appt-1",
    doctor: "Ms. Sita",
    specialty: "Eye-care professional",
    date: "27 Nov 2025",
    time: "10:30 AM",
    status: "Requested",
    notes: "Distance blur follow-up and spectacle check",
  },
];

export const INITIAL_ASSESSMENT: HabitAssessment = {
  dailyScreenTime: "4-8 hours",
  screenBreaks: "Rarely",
  currentDiscomfort: "Dry / tired eyes",
  outdoorTime: "Less than 1 hour",
  usesGlasses: "Yes",
};

export const INITIAL_CHECKLIST: string[] = [
  "Try regular screen breaks; use the 20-20-20 rule as a comfort habit.",
  "Consider adding safe outdoor time to your daily routine.",
  "If symptoms persist, arrange an eye-care professional assessment.",
  "Use prescribed glasses as directed; do not change prescription based on app suggestions.",
];

export const INITIAL_STREAK_STATE: HabitStreakState = {
  currentStreak: 3,
  bestStreak: 5,
  completedDates: [
    formatDateOffset(-3),
    formatDateOffset(-2),
    formatDateOffset(-1),
  ],
  todayCompleted: false,
  todayFeelings: "Fresh",
  todayHabits: [
    {
      id: "habit-2020",
      label: "20-20-20 screen breaks",
      target: "At least 4 breaks during work",
      completed: false,
    },
    {
      id: "habit-outdoor",
      label: "Outdoor natural daylight",
      target: "30+ minutes outside",
      completed: false,
    },
    {
      id: "habit-blink",
      label: "Conscious blinking & hydration",
      target: "6+ glasses of water & blink resets",
      completed: false,
    },
    {
      id: "habit-glasses",
      label: "Wore prescribed eyewear / followed drops",
      target: "As advised by eye specialist",
      completed: false,
    },
    {
      id: "habit-winddown",
      label: "Evening screen wind-down",
      target: "Dimmed screens 30 mins before bed",
      completed: false,
    },
  ],
};

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: "msg-welcome",
    role: "assistant",
    content:
      "Hi there! I'm Viora, your eye-care companion. I can help explain general eye-care information and help you prepare questions for your eye doctor.",
    timestamp: "Now",
  },
];

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [];

export const SAMPLE_PRESCRIPTION_TEXT = `ARAVIND EYE CARE CLINIC · TUTICORIN
Patient: Mahashri | Date: 28 Nov 2026 | Optometrist: Dr. R. Kavitha, B.Optom
RE (OD): SPH -1.75 D | CYL -0.50 D | AXIS 90° | VA 6/6
LE (OS): SPH -1.25 D | CYL -0.25 D | AXIS 85° | VA 6/6
PD: 62 mm | Lens Type: Single Vision Distance with Anti-Reflective Coating
Rx Drops:
1. Refresh Tears (Carboxymethylcellulose 0.5%) Eye Drops — 1 drop both eyes 3 times daily (TDS) for 30 days (dryness & screen strain).
Advice: Wear glasses consistently for distance & driving. Follow 20-20-20 screen breaks. Review in 12 months.`;
