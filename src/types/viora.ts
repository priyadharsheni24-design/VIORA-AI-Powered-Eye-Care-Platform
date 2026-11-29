export type NavPageId =
  | "overview"
  | "profile"
  | "appointments"
  | "records"
  | "progress"
  | "ai-assistant"
  | "vision-screening"
  | "personal-care-plan"
  | "community"
  | "screen-break"
  | "daily-wellness"
  | "help"
  | "settings";

export interface PatientProfile {
  fullName: string;
  email: string;
  dateOfBirth: string;
  phoneNumber: string;
  city: string;
  eyeHistory: string;
}

export interface AppointmentItem {
  id: string;
  doctor: string;
  specialty: string;
  date: string;
  time: string;
  status: "Requested" | "Confirmed" | "Completed";
  notes?: string;
}

export interface EyeRecordItem {
  id: string;
  name: string;
  type: string;
  sizeLabel: string;
  uploadedAt: string;
  previewUrl?: string;
}

export interface VisionMeasurement {
  id: string;
  date: string;
  rightSph: string;
  leftSph: string;
  notes: string;
}

export interface WellnessLogItem {
  id: string;
  type: "Screen break" | "Outdoor break" | "Eye care appointment" | "Rest / sleep";
  timestamp: string;
}

export interface ExtractedEyeDetail {
  sph: string;
  cyl: string;
  axis: string;
  add: string;
  visualAcuity: string;
  easyExplanation: string;
}

export interface ExtractedMedication {
  name: string;
  dosageAndSchedule: string;
  duration: string;
  plainPurpose: string;
}

export interface ExtractedPrescription {
  id: string;
  fileName: string;
  extractedAt: string;
  patientName: string;
  doctorOrClinic: string;
  prescriptionDate: string;
  recommendedLensType: string;
  pupillaryDistance: string;
  plainLanguageSummary: string;
  rightEye: ExtractedEyeDetail;
  leftEye: ExtractedEyeDetail;
  medications: ExtractedMedication[];
  doctorAdvice: string[];
  followUpTiming: string;
  rawExtractedText: string;
}

export interface HabitAssessment {
  dailyScreenTime: string;
  screenBreaks: string;
  currentDiscomfort: string;
  outdoorTime: string;
  usesGlasses: string;
}

export interface DailyHabitTask {
  id: string;
  label: string;
  target: string;
  completed: boolean;
}

export interface HabitStreakState {
  currentStreak: number;
  bestStreak: number;
  completedDates: string[]; // YYYY-MM-DD
  todayCompleted: boolean;
  todayFeelings: string;
  todayHabits: DailyHabitTask[];
}

export interface CommunityPost {
  id: string;
  author: string;
  role: string;
  createdAt: string;
  content: string;
  likes: number;
  likedByMe?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
