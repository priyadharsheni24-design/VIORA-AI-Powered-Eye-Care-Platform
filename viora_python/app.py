import json
import mimetypes
import os
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
TEMPLATES_DIR = BASE_DIR / "templates"
STATIC_DIR = BASE_DIR / "static"


def load_dotenv_file():
    for env_path in (BASE_DIR / ".env", BASE_DIR.parent / ".env"):
        if not env_path.is_file():
            continue
        for line in env_path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val


load_dotenv_file()


def get_ollama_config():
    url = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").strip().rstrip("/")
    model = os.getenv("OLLAMA_MODEL", "llama3.2").strip() or "llama3.2"
    return url, model


def http_post_json(url, payload, timeout=60):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.status, json.loads(resp.read().decode("utf-8"))


def call_gemini_with_retry(contents, system_instruction, json_schema=None):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set.")

    attempts = [
        {"model": "gemini-4-hydrogen", "delay": 0},
        {"model": "gemini-4-hydrogen", "delay": 0.9},
        {"model": "gemini-3.1-flash-lite", "delay": 0.6},
    ]

    last_error = None
    for attempt in attempts:
        if attempt["delay"] > 0:
            time.sleep(attempt["delay"])

        endpoint = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{attempt['model']}:generateContent?key={api_key}"
        )
        payload = {
            "system_instruction": {"parts": [{"text": system_instruction}]},
            "contents": contents,
        }
        if json_schema is not None:
            payload["generationConfig"] = {
                "responseMimeType": "application/json",
                "responseSchema": json_schema,
            }

        try:
            _, data = http_post_json(endpoint, payload, timeout=45)
            candidates = data.get("candidates") or []
            parts = candidates[0].get("content", {}).get("parts", []) if candidates else []
            return "".join(p.get("text", "") for p in parts).strip()
        except urllib.error.HTTPError as exc:
            last_error = exc
            if exc.code in (429, 503):
                continue
            detail = exc.read().decode("utf-8", errors="ignore")
            raise RuntimeError(f"Gemini error ({exc.code}): {detail}") from exc
        except Exception as exc:
            last_error = exc
            continue

    raise RuntimeError(
        "The AI service is temporarily experiencing high demand. Please try again in a few seconds."
    ) from last_error


def call_ollama_chat(messages, json_mode=False):
    ollama_url, ollama_model = get_ollama_config()
    payload = {
        "model": ollama_model,
        "stream": False,
        "messages": messages,
    }
    if json_mode:
        payload["format"] = "json"

    try:
        _, data = http_post_json(f"{ollama_url}/api/chat", payload, timeout=60)
        return (data.get("message") or {}).get("content", "").strip()
    except urllib.error.URLError as exc:
        raise RuntimeError(
            f"Cannot reach Ollama at {ollama_url}. Make sure Ollama is running locally (e.g. 'ollama serve')."
        ) from exc


class VioraHandler(BaseHTTPRequestHandler):
    def send_json(self, status, obj):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_file(self, file_path):
        if not file_path.is_file():
            self.send_error(404, "File not found")
            return
        mime, _ = mimetypes.guess_type(str(file_path))
        data = file_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def read_json_body(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        return json.loads(raw or "{}")

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/" or path == "/index.html":
            self.send_file(TEMPLATES_DIR / "index.html")
            return
        if path == "/api/health":
            self.send_json(200, {"ok": True, "service": "viora-python-stdlib"})
            return
        if path.startswith("/static/"):
            rel = path[len("/static/"):].lstrip("/")
            target = (STATIC_DIR / rel).resolve()
            if STATIC_DIR.resolve() in target.parents or target == STATIC_DIR.resolve():
                self.send_file(target)
                return
        self.send_error(404, "Not found")

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        try:
            body = self.read_json_body()
        except Exception:
            self.send_json(400, {"error": "Invalid JSON body."})
            return

        if path == "/api/prescription/extract":
            self.handle_extract_prescription(body)
        elif path == "/api/ai/chat":
            self.handle_ai_chat(body)
        elif path == "/api/ai/care-plan":
            self.handle_care_plan(body)
        else:
            self.send_json(404, {"error": "Unknown endpoint."})

    def handle_extract_prescription(self, body):
        try:
            image_base64 = body.get("imageBase64", "")
            mime_type = body.get("mimeType", "image/png")
            file_name = body.get("fileName", "Uploaded prescription")
            sample_text = body.get("sampleText", "")

            if not image_base64 and not sample_text:
                self.send_json(400, {"error": "Please choose a prescription image first."})
                return

            prompt_text = (
                "You are Viora's clinical prescription reader helping a patient clearly understand their eye prescription. "
                "Extract every visible detail and translate medical abbreviations (OD, OS, SPH, CYL, AXIS, ADD, PD, VA, TDS/BD/OD) "
                "into warm, simple, everyday English. If a field is not written, return 'Not listed' or an empty array. "
                "Return ONLY valid JSON with keys: patientName, doctorOrClinic, prescriptionDate, recommendedLensType, "
                "pupillaryDistance, plainLanguageSummary, rightEye (sph, cyl, axis, add, visualAcuity, easyExplanation), "
                "leftEye (sph, cyl, axis, add, visualAcuity, easyExplanation), medications (list of {name, dosageAndSchedule, duration, plainPurpose}), "
                "doctorAdvice (list of strings), followUpTiming, rawExtractedText."
            )

            gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
            if gemini_key:
                parts = []
                if image_base64:
                    parts.append({"inline_data": {"mime_type": mime_type, "data": image_base64}})
                parts.append({"text": f"{prompt_text}\n\n{sample_text}" if sample_text else prompt_text})

                schema = {
                    "type": "OBJECT",
                    "properties": {
                        "patientName": {"type": "STRING"},
                        "doctorOrClinic": {"type": "STRING"},
                        "prescriptionDate": {"type": "STRING"},
                        "recommendedLensType": {"type": "STRING"},
                        "pupillaryDistance": {"type": "STRING"},
                        "plainLanguageSummary": {"type": "STRING"},
                        "rightEye": {
                            "type": "OBJECT",
                            "properties": {
                                "sph": {"type": "STRING"},
                                "cyl": {"type": "STRING"},
                                "axis": {"type": "STRING"},
                                "add": {"type": "STRING"},
                                "visualAcuity": {"type": "STRING"},
                                "easyExplanation": {"type": "STRING"},
                            },
                        },
                        "leftEye": {
                            "type": "OBJECT",
                            "properties": {
                                "sph": {"type": "STRING"},
                                "cyl": {"type": "STRING"},
                                "axis": {"type": "STRING"},
                                "add": {"type": "STRING"},
                                "visualAcuity": {"type": "STRING"},
                                "easyExplanation": {"type": "STRING"},
                            },
                        },
                        "medications": {
                            "type": "ARRAY",
                            "items": {
                                "type": "OBJECT",
                                "properties": {
                                    "name": {"type": "STRING"},
                                    "dosageAndSchedule": {"type": "STRING"},
                                    "duration": {"type": "STRING"},
                                    "plainPurpose": {"type": "STRING"},
                                },
                            },
                        },
                        "doctorAdvice": {"type": "ARRAY", "items": {"type": "STRING"}},
                        "followUpTiming": {"type": "STRING"},
                        "rawExtractedText": {"type": "STRING"},
                    },
                }

                raw_json = call_gemini_with_retry(
                    [{"role": "user", "parts": parts}],
                    "Extract optical prescription details accurately in patient-friendly English.",
                    json_schema=schema,
                )
                parsed = json.loads(raw_json or "{}")
            else:
                user_msg = {
                    "role": "user",
                    "content": f"{prompt_text}\n\n{sample_text}" if sample_text else prompt_text,
                }
                if image_base64:
                    user_msg["images"] = [image_base64]
                raw_json = call_ollama_chat([user_msg], json_mode=True)
                parsed = json.loads(raw_json or "{}")

            self.send_json(
                200,
                {
                    "fileName": file_name,
                    "extractedAt": datetime.now(timezone.utc).isoformat(),
                    **parsed,
                },
            )
        except Exception as exc:
            self.send_json(500, {"error": str(exc)})

    def handle_ai_chat(self, body):
        try:
            message = (body.get("message") or "").strip()
            history = body.get("history") or []
            patient_context = body.get("patientContext") or ""
            if not message:
                self.send_json(400, {"error": "Please enter a question."})
                return

            system_prompt = (
                "You are Viora AI, a warm, empathetic, educational eye-care companion inside the Viora patient portal. "
                "Explain eye-care concepts, prescription terms (SPH, CYL, AXIS, ADD, PD), digital eye strain tips, "
                "and doctor-visit preparation questions in clear plain English without diagnosing or prescribing medicines."
            )

            gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
            if gemini_key:
                history_lines = "\n".join(
                    f"{'Patient' if m.get('role') == 'user' else 'Viora AI'}: {m.get('content', '')}"
                    for m in history[-8:]
                )
                full_prompt = "\n\n".join(
                    p
                    for p in [
                        f"Patient context: {patient_context}" if patient_context else "",
                        f"Recent conversation:\n{history_lines}" if history_lines else "",
                        f"Patient question: {message}",
                    ]
                    if p
                )
                reply = call_gemini_with_retry(
                    [{"role": "user", "parts": [{"text": full_prompt}]}],
                    system_prompt,
                )
            else:
                messages = [{"role": "system", "content": system_prompt}]
                if patient_context:
                    messages.append({"role": "system", "content": patient_context})
                for item in history[-8:]:
                    role = "user" if item.get("role") == "user" else "assistant"
                    messages.append({"role": role, "content": item.get("content", "")})
                messages.append({"role": "user", "content": message})
                reply = call_ollama_chat(messages, json_mode=False)

            self.send_json(200, {"reply": reply or "I'm sorry, I couldn't generate a response right now."})
        except Exception as exc:
            self.send_json(500, {"error": str(exc)})

    def handle_care_plan(self, body):
        try:
            prompt = (
                "Create 4 concise, actionable, personalized daily eye-wellness checklist habits for a patient with:\n"
                f"- Daily screen time: {body.get('dailyScreenTime', '4-8 hours')}\n"
                f"- Screen breaks: {body.get('screenBreaks', 'Rarely')}\n"
                f"- Current discomfort: {body.get('currentDiscomfort', 'Dry / tired eyes')}\n"
                f"- Outdoor time: {body.get('outdoorTime', 'Less than 1 hour')}\n"
                f"- Uses prescribed glasses: {body.get('usesGlasses', 'Yes')}\n\n"
                'Return ONLY valid JSON: { "suggestions": [string, string, string, string], "dailyFocusTip": string }'
            )

            gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
            if gemini_key:
                schema = {
                    "type": "OBJECT",
                    "properties": {
                        "suggestions": {"type": "ARRAY", "items": {"type": "STRING"}},
                        "dailyFocusTip": {"type": "STRING"},
                    },
                }
                raw_json = call_gemini_with_retry(
                    [{"role": "user", "parts": [{"text": prompt}]}],
                    "You are Viora AI, providing practical non-diagnostic daily eye-comfort suggestions.",
                    json_schema=schema,
                )
                parsed = json.loads(raw_json or "{}")
            else:
                raw_json = call_ollama_chat([{"role": "user", "content": prompt}], json_mode=True)
                parsed = json.loads(raw_json or "{}")

            self.send_json(200, parsed)
        except Exception as exc:
            self.send_json(500, {"error": str(exc)})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 5000), VioraHandler)
    print("Viora Python server running on http://localhost:5000")
    server.serve_forever()
