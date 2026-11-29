/* Viora Patient Portal — Pure JavaScript Client */
(function () {
  const DEFAULT_EMAIL = "mahashri142010@gmail.com";

  const SAMPLE_RX_TEXT =
    "ARAVIND EYE CARE CLINIC · TUTICORIN\n" +
    "Patient: Mahashri | Date: 28 Nov 2026 | Optometrist: Dr. R. Kavitha, B.Optom\n" +
    "RE (OD): SPH -1.75 D | CYL -0.50 D | AXIS 90° | VA 6/6\n" +
    "LE (OS): SPH -1.25 D | CYL -0.25 D | AXIS 85° | VA 6/6\n" +
    "PD: 62 mm | Lens Type: Single Vision Distance with Anti-Reflective Coating\n" +
    "Rx Drops:\n" +
    "1. Refresh Tears (Carboxymethylcellulose 0.5%) Eye Drops — 1 drop both eyes 3 times daily (TDS) for 30 days (dryness & screen strain).\n" +
    "Advice: Wear glasses consistently for distance & driving. Follow 20-20-20 screen breaks. Review in 12 months.";

  const SCREENING_LINES = [
    { line: 1, letters: "E", size: 64 },
    { line: 2, letters: "F P", size: 46 },
    { line: 3, letters: "T O Z", size: 34 },
    { line: 4, letters: "L P E D", size: 24 },
    { line: 5, letters: "P E C F D", size: 16 },
  ];

  const EYE_EXERCISES = [
    {
      title: "20-20-20 Distance Focus Shift",
      duration: "20 sec · Every 20 mins",
      steps: "Look away at an object at least 20 feet (6 meters) away for 20 seconds to relax focusing muscles.",
    },
    {
      title: "Near-to-Far Accommodation",
      duration: "10 cycles · Once daily",
      steps: "Focus on your thumb at 25 cm for 3 seconds, then shift focus to a distant object across the room for 3 seconds.",
    },
    {
      title: "Warm Palming Relaxation",
      duration: "60 sec · After screen work",
      steps: "Rub palms gently to warm them, close your eyes, and cup palms lightly over closed eyes without pressing.",
    },
    {
      title: "Conscious Blinking Reset",
      duration: "30 sec · Hourly",
      steps: "Close your eyes gently, pause for 1 second, then open. Repeat 10 times to refresh tear film.",
    },
  ];

  const MILESTONES = [
    { days: 3, title: "Steady Starter", reward: "Built an initial 3-day care rhythm" },
    { days: 7, title: "Screen-Smart Week", reward: "One full week of daily eye protection" },
    { days: 14, title: "Clarity Builder", reward: "Two weeks of consistent vision habits" },
    { days: 30, title: "Eye-Care Champion", reward: "Monthly mastery of eye wellness" },
  ];

  const PAGE_TITLES = {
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

  function dateOffset(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  }

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function userKey(email, field) {
    return "viora_py_" + email.trim().toLowerCase() + "__" + field;
  }

  function deriveName(email) {
    const clean = (email.split("@")[0] || "Patient").replace(/[._-]+/g, " ").replace(/\d+/g, "").trim();
    if (!clean) return "Patient";
    return clean.split(/\s+/).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" ");
  }

  function defaultWorkspace(email, providedName) {
    const norm = email.trim().toLowerCase();
    const baseHabits = [
      { id: "h1", label: "20-20-20 screen breaks", target: "At least 4 breaks during work", completed: false },
      { id: "h2", label: "Outdoor natural daylight", target: "30+ minutes outside", completed: false },
      { id: "h3", label: "Conscious blinking & hydration", target: "6+ glasses of water & blink resets", completed: false },
      { id: "h4", label: "Wore prescribed eyewear / drops", target: "As advised by eye specialist", completed: false },
      { id: "h5", label: "Evening screen wind-down", target: "Dimmed screens 30 mins before bed", completed: false },
    ];

    if (norm === DEFAULT_EMAIL) {
      return {
        profile: {
          fullName: "Mahashri",
          email: DEFAULT_EMAIL,
          dateOfBirth: "",
          phoneNumber: "9840842164",
          city: "Tuticorin",
          eyeHistory: "Cannot see things clearly from distance",
        },
        appointments: [
          { id: "a1", doctor: "Ms. Sita", specialty: "Eye-care professional", date: "27 Nov 2025", time: "10:30 AM", status: "Requested" },
        ],
        records: [],
        measurements: [],
        wellnessLogs: [],
        prescriptions: [],
        assessment: {
          dailyScreenTime: "4-8 hours",
          screenBreaks: "Rarely",
          currentDiscomfort: "Dry / tired eyes",
          outdoorTime: "Less than 1 hour",
          usesGlasses: "Yes",
        },
        checklist: [
          "Try regular screen breaks; use the 20-20-20 rule as a comfort habit.",
          "Consider adding safe outdoor time to your daily routine.",
          "If symptoms persist, arrange an eye-care professional assessment.",
          "Use prescribed glasses as directed; do not change prescription based on app suggestions.",
        ],
        streak: {
          currentStreak: 3,
          bestStreak: 5,
          completedDates: [dateOffset(-3), dateOffset(-2), dateOffset(-1)],
          todayCompleted: false,
          todayFeelings: "Fresh",
          todayHabits: baseHabits,
        },
        chat: [
          {
            id: "w1",
            role: "assistant",
            content: "Hi there! I'm Viora, your eye-care companion. I can help explain general eye-care information and help you prepare questions for your eye doctor.",
          },
        ],
      };
    }

    return {
      profile: {
        fullName: providedName || deriveName(norm),
        email: norm,
        dateOfBirth: "",
        phoneNumber: "",
        city: "",
        eyeHistory: "",
      },
      appointments: [],
      records: [],
      measurements: [],
      wellnessLogs: [],
      prescriptions: [],
      assessment: {
        dailyScreenTime: "2-4 hours",
        screenBreaks: "Hourly",
        currentDiscomfort: "None",
        outdoorTime: "1-2 hours",
        usesGlasses: "No",
      },
      checklist: [
        "Try regular screen breaks; use the 20-20-20 rule as a comfort habit.",
        "Consider adding safe outdoor time to your daily routine.",
        "If symptoms persist, arrange an eye-care professional assessment.",
        "Use prescribed glasses as directed; do not change prescription based on app suggestions.",
      ],
      streak: {
        currentStreak: 0,
        bestStreak: 0,
        completedDates: [],
        todayCompleted: false,
        todayFeelings: "Fresh",
        todayHabits: baseHabits,
      },
      chat: [
        {
          id: "w1",
          role: "assistant",
          content: "Hi there! I'm Viora, your eye-care companion. I can help explain general eye-care information and help you prepare questions for your eye doctor.",
        },
      ],
    };
  }

  function loadUser(email, providedName) {
    const d = defaultWorkspace(email, providedName);
    const existingProfile = loadJson(userKey(email, "profile"), null);
    return {
      profile: existingProfile
        ? { ...existingProfile, fullName: providedName || existingProfile.fullName, email: email.trim().toLowerCase() }
        : d.profile,
      appointments: loadJson(userKey(email, "appointments"), d.appointments),
      records: loadJson(userKey(email, "records"), d.records),
      measurements: loadJson(userKey(email, "measurements"), d.measurements),
      wellnessLogs: loadJson(userKey(email, "wellness_logs"), d.wellnessLogs),
      prescriptions: loadJson(userKey(email, "prescriptions"), d.prescriptions),
      assessment: loadJson(userKey(email, "assessment"), d.assessment),
      checklist: loadJson(userKey(email, "checklist"), d.checklist),
      streak: loadJson(userKey(email, "streak"), d.streak),
      chat: loadJson(userKey(email, "chat"), d.chat),
    };
  }

  const state = {
    email: loadJson("viora_py_current_email", DEFAULT_EMAIL),
    authenticated: loadJson("viora_py_auth", true),
    justLoggedOut: false,
    page: "overview",
    mobileMenu: false,
    user: null,
    community: loadJson("viora_py_community", []),
    // Ephemeral UI state
    rxSampleMode: false,
    rxFileName: "",
    rxImageBase64: "",
    rxMimeType: "",
    rxLoading: false,
    rxError: "",
    rxResult: null,
    chatSending: false,
    chatError: "",
    careLoading: false,
    careError: "",
    careFocusTip: "",
    streakBanner: "",
    screening: {
      eye: "right",
      lineIdx: 0,
      step: "letters",
      distanceCm: 100,
      saved: false,
      answers: { both: ["", "", "", "", ""], right: ["", "", "", "", ""], left: ["", "", "", "", ""] },
    },
    breakSeconds: 20 * 60,
    breakRunning: false,
    breakCount: 0,
    relaxSeconds: 120,
    relaxRunning: false,
    relaxMode: "Breathing",
    apptModalOpen: false,
  };

  state.user = loadUser(state.email);

  function persistUser() {
    const e = state.email;
    saveJson("viora_py_current_email", e);
    saveJson("viora_py_auth", state.authenticated);
    saveJson(userKey(e, "profile"), state.user.profile);
    saveJson(userKey(e, "appointments"), state.user.appointments);
    saveJson(userKey(e, "records"), state.user.records);
    saveJson(userKey(e, "measurements"), state.user.measurements);
    saveJson(userKey(e, "wellness_logs"), state.user.wellnessLogs);
    saveJson(userKey(e, "prescriptions"), state.user.prescriptions);
    saveJson(userKey(e, "assessment"), state.user.assessment);
    saveJson(userKey(e, "checklist"), state.user.checklist);
    saveJson(userKey(e, "streak"), state.user.streak);
    saveJson(userKey(e, "chat"), state.user.chat);
    saveJson("viora_py_community", state.community);
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatBold(str) {
    return esc(str).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function calcPower(responses, distanceCm) {
    const dM = Math.max(0.2, Math.min(8, distanceCm / 100));
    let smallest = 0;
    for (let i = 0; i < SCREENING_LINES.length; i++) {
      const target = SCREENING_LINES[i].letters.replace(/[^A-Z]/g, "");
      const input = (responses[i] || "").toUpperCase().replace(/[^A-Z]/g, "");
      if (!input) continue;
      let score = 0;
      for (let j = 0; j < target.length; j++) {
        if (input[j] === target[j]) score += 1;
        else if (input.includes(target[j])) score += 0.6;
      }
      if (score / target.length >= 0.5) smallest = i + 1;
    }

    const factor = 2.0 / dM;
    let raw = 0;
    let acuity = "~6/6 (20/20)";
    if (smallest === 5) {
      raw = dM >= 1.5 ? 0 : dM >= 0.8 ? -0.25 : -0.5;
      acuity = dM >= 1.5 ? "~6/6 (20/20)" : "~6/9 (20/30)";
    } else if (smallest === 4) {
      raw = -0.5 * Math.min(2.2, Math.max(0.7, factor));
      acuity = "~6/12 (20/40)";
    } else if (smallest === 3) {
      raw = -1.1 * Math.min(2.2, Math.max(0.8, factor));
      acuity = "~6/18 (20/60)";
    } else if (smallest === 2) {
      raw = -1.85 * Math.min(2.1, Math.max(0.9, factor));
      acuity = "~6/36 (20/120)";
    } else if (smallest === 1) {
      raw = -2.6 * Math.min(1.9, Math.max(0.95, factor));
      acuity = "~6/60 (20/200)";
    } else {
      raw = -3.75 * Math.min(1.6, Math.max(1.0, factor));
      acuity = "Below 6/60";
    }
    const rounded = Math.round(Math.max(-6, Math.min(0, raw)) * 4) / 4;
    return {
      diopters: rounded,
      formatted: rounded === 0 ? "0.00 D" : rounded.toFixed(2) + " D",
      smallest,
      acuity,
    };
  }

  function renderAuth() {
    const p = state.user.profile;
    return `
      <div class="auth-wrap">
        <div class="hospital-bg"><img src="/static/images/hospital_backdrop.jpg" alt="" /></div>
        <div class="hospital-scrim"></div>
        <div class="auth-card">
          <div class="auth-left">
            <img src="/static/images/clinic_hero.jpg" alt="" />
            <div class="auth-left-inner">
              <div style="display:flex;align-items:center;gap:12px;">
                <span class="brand-icon" style="background:#fff;color:#4c28b8;">👁</span>
                <div>
                  <div style="font-size:20px;font-weight:700;">viora.</div>
                  <div style="font-size:10px;letter-spacing:0.14em;color:#ddd6fe;">OPHTHALMOLOGY PATIENT PORTAL</div>
                </div>
              </div>
              <h1 style="margin-top:28px;font-size:26px;line-height:1.3;">Hospital-grade eye care, organized around you.</h1>
              <p style="font-size:14px;line-height:1.6;color:#ede9fe;">Review prescriptions in plain language, track vision measurements, maintain daily eye-care streaks, and consult Viora AI anytime.</p>
            </div>
            <div class="auth-left-inner" style="font-size:12px;color:#ddd6fe;border-top:1px solid rgba(255,255,255,0.2);padding-top:16px;">
              Each email opens its own private patient profile &amp; records.
            </div>
          </div>
          <div class="auth-right">
            ${state.justLoggedOut ? '<div class="notice-success" style="margin-bottom:16px;">You have been signed out safely from your Viora session.</div>' : ""}
            <h2 style="margin:0;font-size:20px;">Sign in to patient portal</h2>
            <p style="margin:6px 0 20px;font-size:13px;color:#64748b;">Welcome back, ${esc(p.fullName)}. Signing in with another email opens a separate patient workspace.</p>
            <form id="login-form" class="stack" style="gap:14px;">
              <div>
                <label class="field-label">Patient email address</label>
                <input class="input" id="login-email" type="email" value="${esc(state.email)}" required />
              </div>
              <div>
                <label class="field-label">Full name (for new profile)</label>
                <input class="input" id="login-name" type="text" placeholder="Optional for new accounts" />
              </div>
              <div>
                <label class="field-label">Passcode</label>
                <input class="input" type="password" value="••••••••••••" />
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;padding:12px;">Sign in to Patient Workspace →</button>
            </form>
          </div>
        </div>
      </div>
    `;
  }

  function renderOverview() {
    const u = state.user;
    const rx = state.rxResult;
    const latest = u.measurements[0];
    const nextAppt = u.appointments[0];

    return `
      <div class="stack">
        <section class="hero-banner">
          <img src="/static/images/clinic_hero.jpg" alt="" />
          <div class="hero-scrim"></div>
          <div class="hero-content">
            <p class="hero-kicker">VIORA EYE HOSPITAL · PERSONAL CARE PORTAL</p>
            <h2 class="hero-title">A clearer picture of your eye health.</h2>
            <p class="hero-subtitle">Keep your eye-care journey organised, save your records and track your own measurements.</p>
            <div class="hero-actions">
              <button class="btn btn-hero-white" data-nav="appointments">Request an appointment →</button>
              <button class="btn btn-hero-glass" data-nav="ai-assistant">Ask Viora AI</button>
            </div>
          </div>
        </section>

        <section class="card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
            <div>
              <h2 style="margin:0;font-size:18px;">VIORA Smart Prescription Companion</h2>
              <p style="margin:4px 0 0;font-size:13px;color:#64748b;">Upload a prescription image to extract and explain every eye power, drop, and instruction in plain language.</p>
            </div>
            <button id="btn-sample-rx" class="btn btn-soft">Try sample prescription</button>
          </div>

          <div style="margin-top:16px;display:flex;flex-wrap:wrap;align-items:center;gap:12px;">
            <label class="btn btn-secondary" style="cursor:pointer;">
              Choose file
              <input id="rx-file-input" type="file" accept="image/*" style="display:none;" />
            </label>
            <span style="font-size:13px;color:#64748b;">${esc(state.rxFileName || "No file chosen")}</span>
            <button id="btn-extract-rx" class="btn btn-primary" ${state.rxLoading ? "disabled" : ""}>
              ${state.rxLoading ? "Extracting details..." : "Extract prescription text"}
            </button>
          </div>

          ${state.rxSampleMode ? `<div class="notice-purple" style="margin-top:14px;"><strong>Sample prescription ready:</strong><pre class="font-mono" style="margin:6px 0 0;white-space:pre-wrap;font-size:11px;">${esc(SAMPLE_RX_TEXT)}</pre></div>` : ""}
          ${state.rxError ? `<div class="notice-error" style="margin-top:14px;">${esc(state.rxError)}</div>` : ""}

          <p style="margin:14px 0 0;font-size:12px;color:#64748b;">Automated extraction is not clinical validation. Always confirm medicines and dosages with your eye-care professional.</p>

          ${
            rx
              ? `
            <div style="margin-top:20px;border-top:1px solid #e2e8f0;padding-top:20px;" class="stack">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                <div>
                  <div style="font-size:11px;font-weight:700;color:#5b35d5;text-transform:uppercase;">Easy-to-Understand Breakdown</div>
                  <div style="font-size:16px;font-weight:700;">${esc(rx.fileName)}</div>
                </div>
                <button id="btn-save-rx" class="btn btn-soft">Save to prescription history</button>
              </div>
              <div class="notice-purple">
                <strong>What this prescription means for you:</strong><br/>${esc(rx.plainLanguageSummary)}
              </div>
              <div class="grid-4">
                <div class="card" style="padding:12px;background:#f8fafc;"><div style="font-size:11px;color:#64748b;">Clinic / Doctor</div><div style="font-weight:700;font-size:13px;margin-top:4px;">${esc(rx.doctorOrClinic)}</div></div>
                <div class="card" style="padding:12px;background:#f8fafc;"><div style="font-size:11px;color:#64748b;">Date</div><div class="tabular-nums" style="font-weight:700;font-size:13px;margin-top:4px;">${esc(rx.prescriptionDate)}</div></div>
                <div class="card" style="padding:12px;background:#f8fafc;"><div style="font-size:11px;color:#64748b;">Recommended Lens</div><div style="font-weight:700;font-size:13px;margin-top:4px;">${esc(rx.recommendedLensType)}</div></div>
                <div class="card" style="padding:12px;background:#f8fafc;"><div style="font-size:11px;color:#64748b;">PD</div><div class="font-mono" style="font-weight:700;font-size:13px;margin-top:4px;">${esc(rx.pupillaryDistance)}</div></div>
              </div>
              <div class="grid-2">
                ${[
                  { label: "Right Eye (OD)", eye: rx.rightEye || {} },
                  { label: "Left Eye (OS)", eye: rx.leftEye || {} },
                ]
                  .map(
                    (e) => `
                  <div class="card" style="padding:16px;">
                    <div style="display:flex;justify-content:space-between;border-bottom:1px solid #f1f5f9;padding-bottom:8px;">
                      <strong>${e.label}</strong>
                      <span style="font-size:12px;color:#64748b;">VA: ${esc(e.eye.visualAcuity || "Not listed")}</span>
                    </div>
                    <div class="grid-4" style="margin-top:10px;text-align:center;gap:8px;">
                      <div style="background:#f8fafc;padding:8px;border-radius:8px;"><div style="font-size:10px;color:#64748b;">SPH</div><div class="font-mono" style="font-weight:700;">${esc(e.eye.sph || "—")}</div></div>
                      <div style="background:#f8fafc;padding:8px;border-radius:8px;"><div style="font-size:10px;color:#64748b;">CYL</div><div class="font-mono" style="font-weight:700;">${esc(e.eye.cyl || "—")}</div></div>
                      <div style="background:#f8fafc;padding:8px;border-radius:8px;"><div style="font-size:10px;color:#64748b;">AXIS</div><div class="font-mono" style="font-weight:700;">${esc(e.eye.axis || "—")}</div></div>
                      <div style="background:#f8fafc;padding:8px;border-radius:8px;"><div style="font-size:10px;color:#64748b;">ADD</div><div class="font-mono" style="font-weight:700;">${esc(e.eye.add || "—")}</div></div>
                    </div>
                    <p style="margin:12px 0 0;font-size:13px;color:#475569;"><strong>In simple words:</strong> ${esc(e.eye.easyExplanation)}</p>
                  </div>
                `
                  )
                  .join("")}
              </div>
              ${
                (rx.medications || []).length
                  ? `<div class="card" style="padding:16px;"><strong>Prescribed Eye Drops &amp; Medicines</strong>${rx.medications
                      .map(
                        (m) => `<div style="margin-top:10px;padding:10px;background:#f8fafc;border-radius:10px;">
                          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;"><strong>${esc(m.name)}</strong><span style="font-size:12px;color:#5b35d5;">${esc(m.dosageAndSchedule)} · ${esc(m.duration)}</span></div>
                          <div style="font-size:12px;color:#475569;margin-top:4px;"><strong>What it helps with:</strong> ${esc(m.plainPurpose)}</div>
                        </div>`
                      )
                      .join("")}</div>`
                  : ""
              }
            </div>
          `
              : ""
          }
        </section>

        <section class="card">
          <h2 style="margin:0;font-size:18px;">Prescription History</h2>
          ${
            u.prescriptions.length === 0
              ? `<p style="margin:8px 0 0;font-size:13px;color:#64748b;">No prescriptions saved yet.</p>`
              : `<div class="stack" style="margin-top:12px;gap:10px;">${u.prescriptions
                  .map(
                    (p) => `<div style="padding:12px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;">
                      <strong>${esc(p.doctorOrClinic !== "Not listed" ? p.doctorOrClinic : p.fileName)}</strong>
                      <div style="font-size:12px;color:#64748b;margin-top:2px;">${esc(p.prescriptionDate)} · RE SPH ${esc(p.rightEye?.sph)} · LE SPH ${esc(p.leftEye?.sph)}</div>
                      <div style="font-size:12px;color:#334155;margin-top:4px;">${esc(p.plainLanguageSummary)}</div>
                    </div>`
                  )
                  .join("")}</div>`
          }
        </section>

        <section class="grid-4">
          <div class="card"><div style="font-size:12px;color:#64748b;">Vision measurements</div><div class="tabular-nums" style="font-size:26px;font-weight:700;margin-top:8px;">${u.measurements.length}</div><div style="font-size:12px;color:#64748b;margin-top:4px;">Saved in your account</div></div>
          <div class="card"><div style="font-size:12px;color:#64748b;">Appointment requests</div><div class="tabular-nums" style="font-size:26px;font-weight:700;margin-top:8px;">${u.appointments.length}</div><div style="font-size:12px;color:#64748b;margin-top:4px;">Saved requests</div></div>
          <div class="card"><div style="font-size:12px;color:#64748b;">Uploaded reports</div><div class="tabular-nums" style="font-size:26px;font-weight:700;margin-top:8px;">${u.records.length}</div><div style="font-size:12px;color:#64748b;margin-top:4px;">Your private documents</div></div>
          <div class="card"><div style="font-size:12px;color:#64748b;">Wellness activities</div><div class="tabular-nums" style="font-size:26px;font-weight:700;margin-top:8px;">${u.wellnessLogs.length}</div><div style="font-size:12px;color:#64748b;margin-top:4px;">Activities you logged</div></div>
        </section>

        <section class="grid-2">
          <div class="card">
            <h3 style="margin:0;font-size:16px;">Latest vision measurement</h3>
            <p style="margin:4px 0 16px;font-size:12px;color:#64748b;">From the records you entered</p>
            ${
              latest
                ? `<div class="grid-2"><div style="background:#f8fafc;padding:12px;border-radius:10px;"><div style="font-size:12px;color:#64748b;">Right eye SPH</div><div class="font-mono" style="font-size:18px;font-weight:700;">${esc(latest.rightSph)} D</div></div><div style="background:#f8fafc;padding:12px;border-radius:10px;"><div style="font-size:12px;color:#64748b;">Left eye SPH</div><div class="font-mono" style="font-size:18px;font-weight:700;">${esc(latest.leftSph)} D</div></div></div>`
                : `<p style="font-size:13px;color:#64748b;">No measurements saved yet. Add a record under My progress.</p>`
            }
            <button class="btn btn-soft" style="margin-top:16px;" data-nav="progress">Open my progress →</button>
          </div>
          <div class="card">
            <h3 style="margin:0;font-size:16px;">Next appointment</h3>
            <p style="margin:4px 0 16px;font-size:12px;color:#64748b;">Your next saved request</p>
            ${
              nextAppt
                ? `<div style="background:#f8fafc;padding:14px;border-radius:12px;border:1px solid #e2e8f0;"><strong>${esc(nextAppt.doctor)}</strong><div style="font-size:12px;color:#64748b;">${esc(nextAppt.date)} · ${esc(nextAppt.time)} (${esc(nextAppt.status)})</div></div>`
                : `<p style="font-size:13px;color:#64748b;">No upcoming appointment requests.</p>`
            }
            <button class="btn btn-soft" style="margin-top:16px;" data-nav="appointments">View appointments →</button>
          </div>
        </section>
      </div>
    `;
  }

  function renderScreening() {
    const s = state.screening;
    const line = SCREENING_LINES[s.lineIdx];
    const hasRight = s.answers.right.some((x) => x.trim());
    const hasLeft = s.answers.left.some((x) => x.trim());
    const rEst = calcPower(hasRight ? s.answers.right : s.answers.both, s.distanceCm);
    const lEst = calcPower(hasLeft ? s.answers.left : s.answers.both, s.distanceCm);
    const worst = Math.min(rEst.diopters, lEst.diopters);
    const diff = Math.abs(rEst.diopters - lEst.diopters);
    const serious = worst <= -2.25 || diff >= 1.0;

    return `
      <div class="stack">
        <div class="notice-purple">
          <strong>Important:</strong> This is an educational self-check, not a calibrated Snellen chart, eye-power measurement or diagnosis. Screen size, viewing distance and lighting affect results. Arrange a professional eye examination.
        </div>
        <section class="card stack">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <h2 style="margin:0;font-size:18px;">Guided letter-visibility self-check</h2>
              <p style="margin:4px 0 0;font-size:13px;color:#64748b;">Cover one eye gently without pressing, then repeat with the other eye.</p>
            </div>
            <button id="btn-scr-restart" class="btn btn-secondary">Restart check</button>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${["both", "right", "left"]
              .map(
                (m) =>
                  `<button class="btn ${s.eye === m && s.step === "letters" ? "btn-primary" : "btn-secondary"}" data-scr-eye="${m}">${
                    m === "both" ? "Both eyes" : m === "right" ? "Right eye" : "Left eye"
                  }</button>`
              )
              .join("")}
          </div>

          ${
            s.step === "letters"
              ? `
            <div class="chart-box">
              <div style="font-size:11px;font-weight:600;letter-spacing:0.12em;color:#94a3b8;">
                ${s.eye.toUpperCase()} EYE · LINE ${line.line} OF 5 · LETTERS GET SMALLER
              </div>
              <div style="margin-top:24px;min-height:90px;display:flex;align-items:center;justify-content:center;font-size:${line.size}px;font-weight:700;letter-spacing:0.2em;">
                ${esc(line.letters)}
              </div>
            </div>
            <div>
              <label class="field-label">Type the letters you can read</label>
              <input id="scr-letter-input" class="input" type="text" value="${esc(s.answers[s.eye][s.lineIdx])}" placeholder="Enter letters in order (leave blank if blurry)" />
            </div>
            <div style="display:flex;justify-content:space-between;gap:10px;">
              <button id="btn-scr-back" class="btn btn-secondary" ${s.lineIdx === 0 ? "disabled" : ""}>Back</button>
              <button id="btn-scr-next" class="btn btn-primary">${
                s.lineIdx < 4 ? "Next line" : s.eye === "right" && !hasLeft ? "Next: Test Left Eye" : "Continue to Distance"
              }</button>
            </div>
          `
              : s.step === "distance"
              ? `
            <div class="card" style="background:#faf8ff;border-color:#ddd6fe;">
              <h3 style="margin:0;font-size:16px;">From what distance did you read the letters?</h3>
              <p style="margin:4px 0 14px;font-size:13px;color:#475569;">Viewing distance helps estimate your approximate right-eye and left-eye refractive power.</p>
              <div class="grid-3" style="margin-bottom:14px;">
                ${[30, 50, 100, 200, 300, 600]
                  .map(
                    (cm) =>
                      `<button class="btn ${s.distanceCm === cm ? "btn-primary" : "btn-secondary"}" data-dist-cm="${cm}">${cm} cm (${(cm / 100).toFixed(1)} m)</button>`
                  )
                  .join("")}
              </div>
              <div style="display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;">
                <div>
                  <label class="field-label">Or exact distance (cm)</label>
                  <input id="scr-dist-input" class="input font-mono" type="number" min="20" max="800" value="${s.distanceCm}" style="width:140px;" />
                </div>
                <button id="btn-scr-calc" class="btn btn-primary">Calculate approximate eye power →</button>
              </div>
            </div>
          `
              : `
            <div class="stack">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                <div>
                  <div style="font-size:12px;font-weight:700;color:#5b35d5;">ESTIMATE AT ${s.distanceCm} CM</div>
                  <h3 style="margin:2px 0 0;font-size:18px;">Approximate Right &amp; Left Eye Power</h3>
                </div>
                <button id="btn-scr-save" class="btn btn-primary" ${s.saved ? "disabled" : ""}>${s.saved ? "Saved to My Progress" : "Save estimate to My Progress"}</button>
              </div>
              <div class="grid-2">
                <div class="card" style="background:#f8fafc;">
                  <strong>Right Eye (OD)</strong>
                  <div class="font-mono" style="font-size:28px;font-weight:700;color:#3d1d8d;margin-top:8px;">${rEst.formatted}</div>
                  <div style="font-size:12px;color:#64748b;margin-top:4px;">Est. Acuity: ${rEst.acuity} · Line ${rEst.smallest} of 5</div>
                </div>
                <div class="card" style="background:#f8fafc;">
                  <strong>Left Eye (OS)</strong>
                  <div class="font-mono" style="font-size:28px;font-weight:700;color:#3d1d8d;margin-top:8px;">${lEst.formatted}</div>
                  <div style="font-size:12px;color:#64748b;margin-top:4px;">Est. Acuity: ${lEst.acuity} · Line ${lEst.smallest} of 5</div>
                </div>
              </div>
              ${
                serious
                  ? `<div class="notice-serious">
                      <strong>Priority Eye Examination Recommended — Do Not Rely on Eye Exercises Alone</strong>
                      <p style="margin:8px 0;font-size:13px;">Your self-check suggests significant distance blur or a notable power difference between eyes (worst eye ~${worst.toFixed(2)} D). Please schedule a comprehensive dilated eye exam with an optometrist/ophthalmologist promptly. Seek urgent care immediately for sudden vision changes, flashes, floaters, or eye pain.</p>
                      <button class="btn btn-primary" data-nav="appointments">Book an Eye Exam Now →</button>
                    </div>`
                  : `<div class="card">
                      <strong>Suggested Daily Eye-Comfort Exercises</strong>
                      <div class="grid-2" style="margin-top:12px;">
                        ${EYE_EXERCISES.map(
                          (ex) => `<div style="padding:12px;background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0;">
                            <strong>${ex.title}</strong> <span style="font-size:11px;color:#5b35d5;">(${ex.duration})</span>
                            <p style="margin:6px 0 0;font-size:12px;color:#475569;">${ex.steps}</p>
                          </div>`
                        ).join("")}
                      </div>
                    </div>`
              }
            </div>
          `
          }
        </section>
      </div>
    `;
  }

  function renderPersonalCarePlan() {
    const u = state.user;
    const st = u.streak;
    const nextM = MILESTONES.find((m) => m.days > st.currentStreak) || MILESTONES[MILESTONES.length - 1];
    const pct = Math.min(100, Math.round((st.currentStreak / nextM.days) * 100));
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      days.push({
        iso,
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        num: d.getDate(),
        isToday: i === 0,
        done: st.completedDates.includes(iso) || (i === 0 && st.todayCompleted),
      });
    }

    return `
      <div class="stack">
        <div class="grid-2">
          <section class="card">
            <h2 style="margin:0;font-size:18px;">Personal eye-habit assessment</h2>
            <p style="margin:4px 0 16px;font-size:13px;color:#64748b;">Your answers create a practical wellness checklist.</p>
            <form id="care-assess-form" class="stack" style="gap:12px;">
              <div>
                <label class="field-label">Daily screen time</label>
                <select class="select" id="ca-screen">
                  ${["Under 2 hours", "2-4 hours", "4-8 hours", "Over 8 hours"].map((o) => `<option ${u.assessment.dailyScreenTime === o ? "selected" : ""}>${o}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">Screen breaks</label>
                <select class="select" id="ca-breaks">
                  ${["Every 20 minutes", "Hourly", "Rarely"].map((o) => `<option ${u.assessment.screenBreaks === o ? "selected" : ""}>${o}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">Current discomfort</label>
                <select class="select" id="ca-discomfort">
                  ${["None", "Dry / tired eyes", "Mild headaches after screens", "Distance blur"].map((o) => `<option ${u.assessment.currentDiscomfort === o ? "selected" : ""}>${o}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">Outdoor time</label>
                <select class="select" id="ca-outdoor">
                  ${["Less than 1 hour", "1-2 hours", "More than 2 hours"].map((o) => `<option ${u.assessment.outdoorTime === o ? "selected" : ""}>${o}</option>`).join("")}
                </select>
              </div>
              <div>
                <label class="field-label">Do you use prescribed glasses?</label>
                <select class="select" id="ca-glasses">
                  ${["Yes", "No", "Sometimes"].map((o) => `<option ${u.assessment.usesGlasses === o ? "selected" : ""}>${o}</option>`).join("")}
                </select>
              </div>
              <button type="submit" class="btn btn-primary">Save my answers</button>
            </form>
          </section>

          <section class="card stack" style="justify-content:space-between;">
            <div>
              <h2 style="margin:0;font-size:18px;">Your daily care checklist</h2>
              <p style="margin:4px 0 14px;font-size:13px;color:#64748b;">Based on your saved habits</p>
              <div class="stack" style="gap:10px;">
                ${u.checklist.map((c) => `<div style="padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;font-size:13px;">${esc(c)}</div>`).join("")}
              </div>
              ${state.careFocusTip ? `<div class="notice-purple" style="margin-top:12px;"><strong>Today's AI focus:</strong> ${esc(state.careFocusTip)}</div>` : ""}
              ${state.careError ? `<div class="notice-error" style="margin-top:12px;">${esc(state.careError)}</div>` : ""}
            </div>
            <button id="btn-gen-care" class="btn btn-soft" ${state.careLoading ? "disabled" : ""}>
              ${state.careLoading ? "Generating suggestions..." : "Generate AI care suggestions"}
            </button>
          </section>
        </div>

        <section class="card stack">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;border-bottom:1px solid #f1f5f9;padding-bottom:16px;">
            <div>
              <div style="font-size:11px;font-weight:700;color:#5b35d5;text-transform:uppercase;">Daily Eye-Habit Streak Tracker</div>
              <h2 style="margin:2px 0 0;font-size:18px;">Log your daily eye-care progress &amp; keep your streak alive</h2>
            </div>
            <div style="display:flex;gap:12px;">
              <div style="background:linear-gradient(90deg,#45209e,#6338ce);color:#fff;padding:12px 18px;border-radius:14px;">
                <div class="tabular-nums" style="font-size:20px;font-weight:700;">🔥 ${st.currentStreak} Days</div>
                <div style="font-size:11px;color:#ede9fe;">Current streak</div>
              </div>
              <div style="background:#f8fafc;border:1px solid #e2e8f0;padding:12px 18px;border-radius:14px;">
                <div class="tabular-nums" style="font-size:20px;font-weight:700;">${st.bestStreak} Days</div>
                <div style="font-size:11px;color:#64748b;">Personal best</div>
              </div>
            </div>
          </div>

          <div class="${st.todayCompleted ? "notice-success" : "notice-purple"}">
            ${esc(
              state.streakBanner ||
                (st.todayCompleted
                  ? `Today's check-in is complete! Come back tomorrow to reach ${st.currentStreak + 1} days in a row.`
                  : `Your ${st.currentStreak}-day streak is waiting! Log today's habits below to reach Day ${st.currentStreak + 1}.`)
            )}
          </div>

          <div class="streak-week">
            ${days
              .map(
                (d) => `<div class="streak-day ${d.done ? "done" : d.isToday ? "today" : ""}">
                  <div>${d.label}</div>
                  <div class="tabular-nums" style="font-size:14px;margin:4px 0;">${d.done ? "✓" : d.num}</div>
                  <div>${d.done ? "Done" : d.isToday ? "Today" : "—"}</div>
                </div>`
              )
              .join("")}
          </div>

          <div class="stack" style="gap:8px;">
            ${st.todayHabits
              .map(
                (h) => `<label style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border:1px solid #e2e8f0;border-radius:12px;cursor:pointer;">
                  <span style="display:flex;align-items:center;gap:10px;">
                    <input type="checkbox" data-habit-id="${h.id}" ${h.completed ? "checked" : ""} />
                    <span><strong>${esc(h.label)}</strong><br/><span style="font-size:12px;color:#64748b;">${esc(h.target)}</span></span>
                  </span>
                  <span style="font-size:12px;color:#64748b;">${h.completed ? "Logged" : "Pending"}</span>
                </label>`
              )
              .join("")}
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <div>
              <span style="font-size:12px;font-weight:600;margin-right:8px;">Next milestone: ${nextM.title} (${pct}%)</span>
            </div>
            <button id="btn-complete-streak" class="btn btn-primary">
              🔥 ${st.todayCompleted ? "Update today's progress" : `Complete Day ${st.currentStreak + 1} check-in`}
            </button>
          </div>
        </section>
      </div>
    `;
  }

  function renderAiAssistant() {
    const msgs = state.user.chat;
    return `
      <div class="grid-2" style="grid-template-columns:2fr 1fr;">
        <section class="card" style="padding:0;display:flex;flex-direction:column;">
          <div style="padding:16px 20px;border-bottom:1px solid #f1f5f9;">
            <strong>Viora AI assistant</strong>
            <div style="font-size:12px;color:#64748b;">General eye-care companion &amp; visit preparation</div>
          </div>
          <div class="chat-box" id="chat-scroll">
            ${msgs.map((m) => `<div class="chat-bubble ${m.role}">${m.role === "assistant" ? formatBold(m.content) : esc(m.content)}</div>`).join("")}
            ${state.chatSending ? `<div class="chat-bubble assistant">Viora AI is thinking...</div>` : ""}
          </div>
          ${state.chatError ? `<div class="notice-error" style="margin:0 16px 10px;">${esc(state.chatError)}</div>` : ""}
          <form id="chat-form" style="padding:14px 16px;border-top:1px solid #f1f5f9;display:flex;gap:10px;">
            <input id="chat-input" class="input" type="text" placeholder="Ask a general eye-care question..." />
            <button type="submit" class="btn btn-primary" ${state.chatSending ? "disabled" : ""}>Send</button>
          </form>
        </section>
        <aside class="stack">
          <div class="card">
            <strong style="font-size:14px;">Suggested questions</strong>
            <div class="stack" style="gap:8px;margin-top:12px;">
              ${[
                "What does SPH mean in my prescription?",
                "How can I reduce digital eye strain?",
                "What should I ask during my next eye check-up?",
              ]
                .map((q) => `<button class="btn btn-secondary" style="text-align:left;white-space:normal;" data-suggest-q="${esc(q)}">${esc(q)}</button>`)
                .join("")}
            </div>
          </div>
          <div class="notice-purple">
            <strong>Care comes first</strong><br/>Viora AI supports understanding and does not replace an eye-care professional.
          </div>
        </aside>
      </div>
    `;
  }

  function renderSimplePages() {
    const u = state.user;
    if (state.page === "profile") {
      const p = u.profile;
      return `
        <section class="card" style="max-width:720px;">
          <h2 style="margin:0 0 16px;font-size:18px;">My profile</h2>
          <form id="profile-form" class="stack" style="gap:14px;">
            <div class="grid-2">
              <div><label class="field-label">Full name</label><input class="input" id="pf-name" value="${esc(p.fullName)}" /></div>
              <div><label class="field-label">Email address</label><input class="input" id="pf-email" value="${esc(p.email)}" /></div>
              <div><label class="field-label">Date of birth</label><input class="input" type="date" id="pf-dob" value="${esc(p.dateOfBirth)}" /></div>
              <div><label class="field-label">Phone number</label><input class="input" id="pf-phone" value="${esc(p.phoneNumber)}" /></div>
            </div>
            <div><label class="field-label">City</label><input class="input" id="pf-city" value="${esc(p.city)}" /></div>
            <div><label class="field-label">Eye history / notes</label><textarea class="textarea" rows="3" id="pf-history">${esc(p.eyeHistory)}</textarea></div>
            <button type="submit" class="btn btn-primary" style="align-self:flex-start;">Save profile</button>
          </form>
        </section>
      `;
    }

    if (state.page === "appointments") {
      return `
        <section class="card stack">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div><h2 style="margin:0;font-size:18px;">Your appointments</h2><p style="margin:4px 0 0;font-size:13px;color:#64748b;">Keep track of upcoming visits and requests.</p></div>
            <button id="btn-open-appt" class="btn btn-primary">+ Book appointment</button>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th></tr></thead>
              <tbody>
                ${
                  u.appointments.length === 0
                    ? `<tr><td colspan="4" style="color:#64748b;">No appointment requests yet.</td></tr>`
                    : u.appointments.map((a) => `<tr><td><strong>${esc(a.doctor)}</strong><br/><span style="font-size:12px;color:#64748b;">${esc(a.specialty)}</span></td><td>${esc(a.date)}</td><td>${esc(a.time)}</td><td style="color:#5b35d5;font-weight:600;">${esc(a.status)}</td></tr>`).join("")
                }
              </tbody>
            </table>
          </div>
          ${
            state.apptModalOpen
              ? `<form id="appt-form" class="card" style="background:#f8fafc;">
                  <strong>Request new appointment</strong>
                  <div class="grid-3" style="margin:12px 0;">
                    <input class="input" id="ap-doc" value="Ms. Sita" placeholder="Doctor" required />
                    <input class="input" id="ap-date" type="date" value="2026-12-05" required />
                    <input class="input" id="ap-time" value="10:30 AM" required />
                  </div>
                  <div style="display:flex;gap:10px;">
                    <button type="submit" class="btn btn-primary">Submit request</button>
                    <button type="button" id="btn-close-appt" class="btn btn-secondary">Cancel</button>
                  </div>
                </form>`
              : ""
          }
        </section>
      `;
    }

    if (state.page === "records") {
      return `
        <section class="card stack">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div><h2 style="margin:0;font-size:18px;">Your eye-care records</h2><p style="margin:4px 0 0;font-size:13px;color:#64748b;">Upload a PDF or image of your eye care report.</p></div>
            <label class="btn btn-primary" style="cursor:pointer;">Upload report<input id="rec-upload" type="file" accept="image/*,.pdf" style="display:none;" /></label>
          </div>
          ${
            u.records.length === 0
              ? `<div style="padding:40px;text-align:center;border:1px dashed #cbd5e1;border-radius:14px;color:#64748b;">No documents uploaded yet</div>`
              : u.records.map((r) => `<div style="display:flex;justify-content:space-between;padding:12px;border:1px solid #e2e8f0;border-radius:12px;"><span><strong>${esc(r.name)}</strong> · ${esc(r.sizeLabel)}</span><button class="btn btn-secondary" data-del-rec="${r.id}">Remove</button></div>`).join("")
          }
        </section>
      `;
    }

    if (state.page === "progress") {
      const latest = u.measurements[0];
      return `
        <div class="stack">
          <section class="card">
            <h2 style="margin:0;font-size:18px;">Your vision journey</h2>
            <div class="grid-2" style="margin-top:14px;">
              <div class="card" style="background:#f8fafc;"><div>Latest · Right eye</div><div class="font-mono" style="font-size:24px;font-weight:700;margin-top:6px;">${latest ? esc(latest.rightSph) + " D SPH" : "— D SPH"}</div></div>
              <div class="card" style="background:#f8fafc;"><div>Latest · Left eye</div><div class="font-mono" style="font-size:24px;font-weight:700;margin-top:6px;">${latest ? esc(latest.leftSph) + " D SPH" : "— D SPH"}</div></div>
            </div>
          </section>
          <section class="card">
            <h3 style="margin:0 0 12px;font-size:16px;">Add a vision measurement</h3>
            <form id="meas-form" class="stack" style="gap:12px;">
              <div class="grid-3">
                <input class="input" type="date" id="ms-date" value="${new Date().toISOString().slice(0, 10)}" />
                <input class="input font-mono" id="ms-right" placeholder="Right eye SPH (e.g. -1.50)" />
                <input class="input font-mono" id="ms-left" placeholder="Left eye SPH (e.g. -1.25)" />
              </div>
              <input class="input" id="ms-notes" placeholder="Notes" />
              <button type="submit" class="btn btn-primary" style="align-self:flex-start;">Save measurement</button>
            </form>
          </section>
          <section class="card">
            <h3 style="margin:0 0 12px;font-size:16px;">Wellness activity log</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${["Screen break", "Outdoor break", "Eye care appointment", "Rest / sleep"].map((t) => `<button class="btn btn-secondary" data-log-well="${t}">+ ${t}</button>`).join("")}
            </div>
            <div class="stack" style="gap:6px;margin-top:12px;">
              ${u.wellnessLogs.slice(0, 6).map((w) => `<div style="display:flex;justify-content:space-between;padding:8px 12px;background:#f8fafc;border-radius:8px;font-size:12px;"><strong>${esc(w.type)}</strong><span>${esc(w.timestamp)}</span></div>`).join("")}
            </div>
          </section>
        </div>
      `;
    }

    if (state.page === "community") {
      return `
        <div class="stack">
          <section class="card">
            <h2 style="margin:0 0 10px;font-size:18px;">VIORA community</h2>
            <form id="comm-form" class="stack" style="gap:10px;">
              <textarea id="comm-text" class="textarea" rows="3" placeholder="Share a positive habit or ask the community a general question..."></textarea>
              <button type="submit" class="btn btn-primary" style="align-self:flex-start;">Publish post</button>
            </form>
          </section>
          ${
            state.community.length === 0
              ? `<div class="card" style="text-align:center;color:#64748b;">Be the first to share a supportive message.</div>`
              : state.community.map((p) => `<div class="card"><strong>${esc(p.author)}</strong> <span style="font-size:12px;color:#64748b;">· ${esc(p.createdAt)}</span><p style="margin:8px 0 0;font-size:14px;">${esc(p.content)}</p></div>`).join("")
          }
        </div>
      `;
    }

    if (state.page === "screen-break") {
      const m = String(Math.floor(state.breakSeconds / 60)).padStart(2, "0");
      const sec = String(state.breakSeconds % 60).padStart(2, "0");
      return `
        <section class="card" style="max-width:640px;margin:0 auto;text-align:center;">
          <h2 style="margin:0;font-size:18px;">20-20-20 screen break coach</h2>
          <p style="font-size:13px;color:#64748b;">Every 20 minutes, take a 20-second break looking 20 feet away.</p>
          <div id="break-clock" class="font-mono" style="font-size:56px;font-weight:700;color:#3d1d8d;margin:24px 0;">${m}:${sec}</div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button id="btn-break-toggle" class="btn btn-primary">${state.breakRunning ? "Pause timer" : "Start timer"}</button>
            <button id="btn-break-reset" class="btn btn-secondary">Reset</button>
            <button id="btn-break-done" class="btn btn-soft">I took a break</button>
          </div>
          <p style="margin-top:16px;font-size:12px;color:#64748b;">Breaks completed this session: <strong>${state.breakCount}</strong></p>
        </section>
      `;
    }

    if (state.page === "daily-wellness") {
      const m = String(Math.floor(state.relaxSeconds / 60)).padStart(2, "0");
      const sec = String(state.relaxSeconds % 60).padStart(2, "0");
      return `
        <div class="stack">
          <section class="card grid-2">
            <div style="background:#f8fafc;padding:18px;border-radius:14px;">
              <strong>Food for general eye health</strong>
              <ul style="font-size:13px;color:#475569;line-height:1.8;padding-left:18px;">
                <li>Leafy greens such as spinach in a balanced diet.</li>
                <li>Colourful vegetables like carrots and sweet potatoes.</li>
                <li>Omega-3 fats, nuts, eggs, fruit, and regular water.</li>
              </ul>
            </div>
            <div style="background:#f8fafc;padding:18px;border-radius:14px;text-align:center;">
              <strong>Guided relaxation (${esc(state.relaxMode)})</strong>
              <div id="relax-clock" class="font-mono" style="font-size:40px;font-weight:700;color:#3d1d8d;margin:20px 0;">${m}:${sec}</div>
              <div style="display:flex;gap:10px;justify-content:center;">
                <button id="btn-relax-toggle" class="btn btn-primary">${state.relaxRunning ? "Pause" : "Start"}</button>
                <button id="btn-relax-reset" class="btn btn-secondary">Reset</button>
              </div>
            </div>
          </section>
        </div>
      `;
    }

    if (state.page === "help") {
      return `<section class="card"><h2>Help centre</h2><p style="color:#475569;">Upload prescriptions on Overview for plain-English explanations, use Vision screening for educational self-checks, and track your daily habits in Personal care plan.</p></section>`;
    }

    return `
      <section class="card" style="max-width:640px;">
        <h2>Portal settings</h2>
        <button id="btn-reset-ws" class="btn btn-secondary">Reset saved workspace data</button>
      </section>
    `;
  }

  function render() {
    const root = document.getElementById("app");
    if (!state.authenticated) {
      root.innerHTML = renderAuth();
      bindEvents();
      return;
    }

    const p = state.user.profile;
    const initLetter = (p.fullName.trim()[0] || "P").toUpperCase();
    const navItems = [
      ["overview", "Overview"],
      ["profile", "My profile"],
      ["appointments", "Appointments"],
      ["records", "Eye records"],
      ["progress", "My progress"],
      ["ai-assistant", "AI eye assistant", "AI"],
      ["vision-screening", "Vision screening"],
      ["personal-care-plan", "Personal care plan"],
      ["community", "Eye-care community"],
      ["screen-break", "Screen break coach"],
      ["daily-wellness", "Daily wellness"],
    ];

    let bodyHtml = "";
    if (state.page === "overview") bodyHtml = renderOverview();
    else if (state.page === "vision-screening") bodyHtml = renderScreening();
    else if (state.page === "personal-care-plan") bodyHtml = renderPersonalCarePlan();
    else if (state.page === "ai-assistant") bodyHtml = renderAiAssistant();
    else bodyHtml = renderSimplePages();

    root.innerHTML = `
      <div class="hospital-bg"><img src="/static/images/hospital_backdrop.jpg" alt="" /></div>
      <div class="hospital-scrim"></div>
      <div class="portal-shell">
        <aside class="sidebar ${state.mobileMenu ? "mobile-open" : ""}">
          <button class="sidebar-brand" data-nav="overview">
            <span class="brand-icon">👁</span>
            <span>
              <span class="brand-title" style="display:block;">viora.</span>
              <span class="brand-sub" style="display:block;">EYE CARE, MADE PERSONAL</span>
            </span>
          </button>
          <div class="sidebar-scroll">
            <p class="nav-section-label">PATIENT WORKSPACE</p>
            ${navItems
              .map(
                ([id, label, badge]) =>
                  `<button class="nav-btn ${state.page === id ? "active" : ""}" data-nav="${id}">
                    <span class="nav-btn-left">${label}</span>
                    ${badge ? `<span class="nav-badge">${badge}</span>` : ""}
                  </button>`
              )
              .join("")}
            <p class="nav-section-label">SUPPORT</p>
            <button class="nav-btn ${state.page === "help" ? "active" : ""}" data-nav="help"><span class="nav-btn-left">Help centre</span></button>
            <button class="nav-btn ${state.page === "settings" ? "active" : ""}" data-nav="settings"><span class="nav-btn-left">Settings</span></button>
          </div>
          <div class="sidebar-footer">
            <div class="sidebar-promo">
              <p class="sidebar-promo-title">Your eye health matters</p>
              <p class="sidebar-promo-desc">Keep your records together and stay connected with your eye-care team.</p>
              <button class="sidebar-promo-link" data-nav="records">View records →</button>
            </div>
            <div class="sidebar-user-row">
              <button class="sidebar-user-btn" data-nav="profile">
                <span class="avatar-circle">${esc(initLetter)}</span>
                <span style="min-width:0;">
                  <span style="display:block;font-size:13px;font-weight:700;">${esc(p.fullName)}</span>
                  <span style="display:block;font-size:11px;color:#64748b;">Patient account</span>
                </span>
              </button>
              <button class="btn btn-logout" data-logout="1">Log out</button>
            </div>
          </div>
        </aside>

        <div class="main-col">
          <header class="top-header">
            <div style="display:flex;align-items:center;gap:10px;">
              <button id="btn-mobile-menu" class="mobile-menu-btn">☰</button>
              <div>
                <p class="header-crumb">Viora Eye Hospital · Patient portal / ${PAGE_TITLES[state.page]}</p>
                <h1 class="header-title">${PAGE_TITLES[state.page]}</h1>
              </div>
            </div>
            <div class="header-actions">
              <button class="user-pill" data-nav="profile">
                <span style="font-size:12px;font-weight:700;">${esc(p.fullName)}</span>
                <span class="avatar-circle" style="width:30px;height:30px;">${esc(initLetter)}</span>
              </button>
              <button class="btn btn-logout" data-logout="1">Log out</button>
            </div>
          </header>

          <main class="content-wrap">
            ${bodyHtml}
            <footer class="footer-note">
              VIORA stores information you enter and provides general educational support. Always consult a qualified eye-care professional for diagnosis and treatment.
            </footer>
          </main>
        </div>
      </div>

      ${
        state.page !== "ai-assistant"
          ? `<button class="floating-viora-ai" data-nav="ai-assistant" title="Open Viora AI">
              <span class="floating-ai-icon">✦</span>
              <span>VIORA AI</span>
            </button>`
          : ""
      }
    `;

    bindEvents();
  }

  function bindEvents() {
    // Login
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value.trim().toLowerCase();
        const name = document.getElementById("login-name").value.trim();
        if (!email) return;
        state.email = email;
        state.user = loadUser(email, name || undefined);
        state.authenticated = true;
        state.justLoggedOut = false;
        state.page = "overview";
        state.rxResult = null;
        persistUser();
        render();
      });
      return;
    }

    // Navigation & Logout
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.addEventListener("click", () => {
        state.page = el.getAttribute("data-nav");
        state.mobileMenu = false;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (state.page === "ai-assistant") {
          setTimeout(() => document.getElementById("chat-input")?.focus(), 50);
        }
      });
    });

    document.querySelectorAll("[data-logout]").forEach((el) => {
      el.addEventListener("click", () => {
        state.authenticated = false;
        state.justLoggedOut = true;
        persistUser();
        render();
      });
    });

    document.getElementById("btn-mobile-menu")?.addEventListener("click", () => {
      state.mobileMenu = !state.mobileMenu;
      render();
    });

    // Prescription Extract
    document.getElementById("btn-sample-rx")?.addEventListener("click", () => {
      state.rxSampleMode = true;
      state.rxFileName = "Sample_Clinic_Prescription.png";
      state.rxImageBase64 = "";
      state.rxError = "";
      render();
    });

    document.getElementById("rx-file-input")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      state.rxSampleMode = false;
      state.rxFileName = file.name;
      state.rxMimeType = file.type || "image/png";
      state.rxError = "";
      const reader = new FileReader();
      reader.onload = () => {
        state.rxImageBase64 = String(reader.result || "").split(",")[1] || "";
        render();
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("btn-extract-rx")?.addEventListener("click", async () => {
      if (!state.rxImageBase64 && !state.rxSampleMode) {
        state.rxError = "Please choose a prescription image or click 'Try sample prescription'.";
        render();
        return;
      }
      state.rxLoading = true;
      state.rxError = "";
      render();
      try {
        const resp = await fetch("/api/prescription/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            state.rxSampleMode
              ? { fileName: state.rxFileName, sampleText: SAMPLE_RX_TEXT }
              : { fileName: state.rxFileName, imageBase64: state.rxImageBase64, mimeType: state.rxMimeType }
          ),
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || "Extraction failed.");
        state.rxResult = { id: "rx-" + Date.now(), ...data };
      } catch (err) {
        state.rxError = err.message || "Unable to extract prescription.";
      } finally {
        state.rxLoading = false;
        render();
      }
    });

    document.getElementById("btn-save-rx")?.addEventListener("click", () => {
      if (!state.rxResult) return;
      state.user.prescriptions.unshift(state.rxResult);
      persistUser();
      render();
    });

    // Vision Screening
    document.querySelectorAll("[data-scr-eye]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.screening.eye = btn.getAttribute("data-scr-eye");
        state.screening.lineIdx = 0;
        state.screening.step = "letters";
        render();
      });
    });

    document.getElementById("scr-letter-input")?.addEventListener("input", (e) => {
      state.screening.answers[state.screening.eye][state.screening.lineIdx] = e.target.value.toUpperCase();
    });

    document.getElementById("btn-scr-back")?.addEventListener("click", () => {
      state.screening.lineIdx = Math.max(0, state.screening.lineIdx - 1);
      render();
    });

    document.getElementById("btn-scr-next")?.addEventListener("click", () => {
      const s = state.screening;
      if (s.lineIdx < 4) {
        s.lineIdx++;
      } else if (s.eye === "right" && !s.answers.left.some((x) => x.trim())) {
        s.eye = "left";
        s.lineIdx = 0;
      } else {
        s.step = "distance";
      }
      render();
    });

    document.getElementById("btn-scr-restart")?.addEventListener("click", () => {
      state.screening = {
        eye: "right",
        lineIdx: 0,
        step: "letters",
        distanceCm: 100,
        saved: false,
        answers: { both: ["", "", "", "", ""], right: ["", "", "", "", ""], left: ["", "", "", "", ""] },
      };
      render();
    });

    document.querySelectorAll("[data-dist-cm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.screening.distanceCm = Number(btn.getAttribute("data-dist-cm"));
        render();
      });
    });

    document.getElementById("scr-dist-input")?.addEventListener("input", (e) => {
      const val = Number(e.target.value);
      if (val >= 20) state.screening.distanceCm = val;
    });

    document.getElementById("btn-scr-calc")?.addEventListener("click", () => {
      state.screening.step = "results";
      render();
    });

    document.getElementById("btn-scr-save")?.addEventListener("click", () => {
      const s = state.screening;
      const hasRight = s.answers.right.some((x) => x.trim());
      const hasLeft = s.answers.left.some((x) => x.trim());
      const rEst = calcPower(hasRight ? s.answers.right : s.answers.both, s.distanceCm);
      const lEst = calcPower(hasLeft ? s.answers.left : s.answers.both, s.distanceCm);
      state.user.measurements.unshift({
        id: "m-" + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        rightSph: rEst.diopters.toFixed(2),
        leftSph: lEst.diopters.toFixed(2),
        notes: "Self-check estimate at " + s.distanceCm + " cm",
      });
      s.saved = true;
      persistUser();
      render();
    });

    // Care Plan & Streaks
    document.getElementById("care-assess-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      state.user.assessment = {
        dailyScreenTime: document.getElementById("ca-screen").value,
        screenBreaks: document.getElementById("ca-breaks").value,
        currentDiscomfort: document.getElementById("ca-discomfort").value,
        outdoorTime: document.getElementById("ca-outdoor").value,
        usesGlasses: document.getElementById("ca-glasses").value,
      };
      persistUser();
      render();
    });

    document.getElementById("btn-gen-care")?.addEventListener("click", async () => {
      state.careLoading = true;
      state.careError = "";
      render();
      try {
        const resp = await fetch("/api/ai/care-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(state.user.assessment),
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || "Failed to generate suggestions.");
        if (Array.isArray(data.suggestions)) state.user.checklist = data.suggestions;
        state.careFocusTip = data.dailyFocusTip || "";
        persistUser();
      } catch (err) {
        state.careError = err.message || "Error generating care suggestions.";
      } finally {
        state.careLoading = false;
        render();
      }
    });

    document.querySelectorAll("[data-habit-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.getAttribute("data-habit-id");
        const h = state.user.streak.todayHabits.find((x) => x.id === id);
        if (h) h.completed = cb.checked;
        persistUser();
        render();
      });
    });

    document.getElementById("btn-complete-streak")?.addEventListener("click", () => {
      const st = state.user.streak;
      const today = new Date().toISOString().slice(0, 10);
      if (!st.todayCompleted) {
        st.currentStreak += 1;
        st.bestStreak = Math.max(st.bestStreak, st.currentStreak);
        if (!st.completedDates.includes(today)) st.completedDates.push(today);
        st.todayCompleted = true;
      }
      state.streakBanner = `Day ${st.currentStreak} logged! Come back tomorrow to keep your streak growing.`;
      persistUser();
      render();
    });

    // Chat
    async function submitChat(text) {
      const msg = text.trim();
      if (!msg || state.chatSending) return;
      state.chatError = "";
      state.user.chat.push({ id: "u-" + Date.now(), role: "user", content: msg });
      state.chatSending = true;
      persistUser();
      render();
      try {
        const resp = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: msg,
            history: state.user.chat,
            patientContext: "Patient: " + state.user.profile.fullName,
          }),
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || "Unable to reach Viora AI.");
        state.user.chat.push({ id: "a-" + Date.now(), role: "assistant", content: data.reply });
        persistUser();
      } catch (err) {
        state.chatError = err.message || "Failed to contact Viora AI.";
      } finally {
        state.chatSending = false;
        render();
        const box = document.getElementById("chat-scroll");
        if (box) box.scrollTop = box.scrollHeight;
      }
    }

    document.getElementById("chat-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      submitChat(document.getElementById("chat-input").value);
    });

    document.querySelectorAll("[data-suggest-q]").forEach((btn) => {
      btn.addEventListener("click", () => submitChat(btn.getAttribute("data-suggest-q")));
    });

    // Profile, Appointments, Records, Progress, Community, Timers
    document.getElementById("profile-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      state.user.profile = {
        fullName: document.getElementById("pf-name").value,
        email: document.getElementById("pf-email").value,
        dateOfBirth: document.getElementById("pf-dob").value,
        phoneNumber: document.getElementById("pf-phone").value,
        city: document.getElementById("pf-city").value,
        eyeHistory: document.getElementById("pf-history").value,
      };
      persistUser();
      render();
    });

    document.getElementById("btn-open-appt")?.addEventListener("click", () => {
      state.apptModalOpen = true;
      render();
    });
    document.getElementById("btn-close-appt")?.addEventListener("click", () => {
      state.apptModalOpen = false;
      render();
    });
    document.getElementById("appt-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      state.user.appointments.unshift({
        id: "ap-" + Date.now(),
        doctor: document.getElementById("ap-doc").value,
        specialty: "Eye-care professional",
        date: document.getElementById("ap-date").value,
        time: document.getElementById("ap-time").value,
        status: "Requested",
      });
      state.apptModalOpen = false;
      persistUser();
      render();
    });

    document.getElementById("rec-upload")?.addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      state.user.records.unshift({
        id: "r-" + Date.now(),
        name: f.name,
        sizeLabel: Math.max(1, Math.round(f.size / 1024)) + " KB",
      });
      persistUser();
      render();
    });

    document.querySelectorAll("[data-del-rec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-del-rec");
        state.user.records = state.user.records.filter((r) => r.id !== id);
        persistUser();
        render();
      });
    });

    document.getElementById("meas-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      state.user.measurements.unshift({
        id: "ms-" + Date.now(),
        date: document.getElementById("ms-date").value,
        rightSph: document.getElementById("ms-right").value || "0.00",
        leftSph: document.getElementById("ms-left").value || "0.00",
        notes: document.getElementById("ms-notes").value,
      });
      persistUser();
      render();
    });

    document.querySelectorAll("[data-log-well]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.user.wellnessLogs.unshift({
          id: "w-" + Date.now(),
          type: btn.getAttribute("data-log-well"),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        });
        persistUser();
        render();
      });
    });

    document.getElementById("comm-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const txt = document.getElementById("comm-text").value.trim();
      if (!txt) return;
      state.community.unshift({
        author: state.user.profile.fullName || "Patient",
        createdAt: new Date().toLocaleDateString(),
        content: txt,
      });
      persistUser();
      render();
    });

    document.getElementById("btn-break-toggle")?.addEventListener("click", () => {
      state.breakRunning = !state.breakRunning;
      render();
    });
    document.getElementById("btn-break-reset")?.addEventListener("click", () => {
      state.breakRunning = false;
      state.breakSeconds = 20 * 60;
      render();
    });
    document.getElementById("btn-break-done")?.addEventListener("click", () => {
      state.breakCount += 1;
      state.breakSeconds = 20 * 60;
      render();
    });

    document.getElementById("btn-relax-toggle")?.addEventListener("click", () => {
      state.relaxRunning = !state.relaxRunning;
      render();
    });
    document.getElementById("btn-relax-reset")?.addEventListener("click", () => {
      state.relaxRunning = false;
      state.relaxSeconds = 120;
      render();
    });

    document.getElementById("btn-reset-ws")?.addEventListener("click", () => {
      state.user = defaultWorkspace(state.email);
      persistUser();
      render();
    });
  }

  setInterval(() => {
    if (state.breakRunning) {
      if (state.breakSeconds <= 1) {
        state.breakRunning = false;
        state.breakCount += 1;
        state.breakSeconds = 20 * 60;
        render();
      } else {
        state.breakSeconds -= 1;
        const el = document.getElementById("break-clock");
        if (el) {
          el.textContent =
            String(Math.floor(state.breakSeconds / 60)).padStart(2, "0") +
            ":" +
            String(state.breakSeconds % 60).padStart(2, "0");
        }
      }
    }
    if (state.relaxRunning) {
      if (state.relaxSeconds <= 1) {
        state.relaxRunning = false;
        state.relaxSeconds = 120;
        render();
      } else {
        state.relaxSeconds -= 1;
        const el = document.getElementById("relax-clock");
        if (el) {
          el.textContent =
            String(Math.floor(state.relaxSeconds / 60)).padStart(2, "0") +
            ":" +
            String(state.relaxSeconds % 60).padStart(2, "0");
        }
      }
    }
  }, 1000);

  render();
})();
