

# Viora — Personal Eye Care Portal

Viora is a personal eye-care web application designed to help patients understand their eye prescriptions in simple language, perform basic at-home vision check-ins, track daily eye-wellness habits, and chat with an AI eye-care assistant.

---

## Key Features

### 1. Overview & Easy Prescription Reader
- Upload an eye prescription image or load a sample prescription.
- Automatically extracts clinic details, lens type, Pupillary Distance (PD), Right Eye (OD) & Left Eye (OS) measurements (`SPH`, `CYL`, `AXIS`, `ADD`, `VA`), medications/drops, and doctor advice.
- Translates medical abbreviations into clear, everyday English and saves readings to **Prescription History**.

### 2. Vision Screening Check-In
- Step-by-step Snellen letter test for **Both Eyes**, **Right Eye (OD)**, and **Left Eye (OS)**.
- Asks for the viewing distance you used and estimates your approximate eye power in diopters (`D`).
- Provides tailored guidance:
  - **Mild/Moderate:** Suggests safe, guided eye-comfort exercises.
  - **Higher Severity or Large Difference Between Eyes:** Advises scheduling a priority clinical eye exam with urgent warning signs instead of exercises.

### 3. Personal Care Plan & Habit Streaks
- Interactive daily eye-wellness checklist (20-20-20 breaks, blinking, hydration, outdoor light, screen distance).
- Tracks your **Current Streak**, **Best Streak**, **7-Day Consistency Calendar**, and milestone badges (`3`, `7`, `14`, `30` days).
- Generates personalized AI habit suggestions based on your daily screen time and eye discomfort.

### 4. Viora AI Eye Assistant
- Accessible from the sidebar or the floating **VIORA AI** button in the bottom-right corner.
- Answers eye-care questions, explains prescription terms, and helps you prepare questions for your eye doctor.

### 5. Complete Patient Portal & Multi-Account Support
- Includes **My Profile**, **Appointments**, **Eye Records**, **My Progress**, **Eye-Care Community**, **Screen Break Coach**, **Daily Wellness**, **Help Centre**, and **Settings**.
- Hospital-style sign-in and logout flow where each email address keeps its own separate saved data.

---

## Tech Stack

- **Web App (Primary):** React, TypeScript, Tailwind CSS, Vite, Express (`server.ts`)
- **Python App (Alternative):** Built-in Python 3 HTTP server (`viora_python/app.py`) with HTML, CSS, and Vanilla JavaScript (zero external `pip` packages required)
- **AI Support:** Google Gemini API (`GEMINI_API_KEY`) or local **Ollama** (`OLLAMA_URL` + `OLLAMA_MODEL`)

---

## Project Structure

- `src/` — React frontend pages, components, and initial data
- `server.ts` — Express backend API and Vite dev/static server
- `viora_python/` — Standalone Python + HTML/CSS/JS version (`app.py`, `templates/`, `static/`)
- `.env.example` — Sample environment variables for Gemini or Ollama

---

## How to Run

### Option A: Python Version (No `pip install` needed)
```cmd
cd viora_python
python app.py
