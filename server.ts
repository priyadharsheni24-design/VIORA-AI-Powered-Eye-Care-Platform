import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function extractFriendlyError(err: unknown, fallback: string): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : fallback;
  if (raw.includes("503") || raw.includes("UNAVAILABLE") || raw.includes("high demand")) {
    return {
      status: 503,
      message: "The AI service is temporarily experiencing high demand. Please wait a few seconds and try again.",
    };
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Too many AI requests right now. Please pause a moment and try again.",
    };
  }
  return { status: 500, message: raw || fallback };
}

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("high demand") ||
    msg.includes("429") ||
    msg.includes("fetch failed")
  );
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: {
    contents: Parameters<GoogleGenAI["models"]["generateContent"]>[0]["contents"];
    config: NonNullable<Parameters<GoogleGenAI["models"]["generateContent"]>[0]["config"]>;
  }
) {
  const attempts: Array<{ model: string; delayMs: number; stripThinking?: boolean }> = [
    { model: "gemini-4-hydrogen", delayMs: 0 },
    { model: "gemini-4-hydrogen", delayMs: 900 },
    { model: "gemini-3.1-flash-lite", delayMs: 600, stripThinking: true },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await new Promise((r) => setTimeout(r, attempt.delayMs));
    }
    try {
      const config = attempt.stripThinking
        ? (() => {
            const { thinkingConfig: _omit, ...rest } = params.config;
            return rest;
          })()
        : params.config;
      return await ai.models.generateContent({
        model: attempt.model,
        contents: params.contents,
        config,
      });
    } catch (err) {
      lastError = err;
      if (!isTransientError(err)) {
        throw err;
      }
    }
  }
  throw lastError;
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "viora-api" });
});

app.post("/api/prescription/extract", async (req, res) => {
  try {
    const { imageBase64, mimeType, fileName, sampleText } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      fileName?: string;
      sampleText?: string;
    };

    if (!imageBase64 && !sampleText) {
      res.status(400).json({ error: "Please choose a prescription image first." });
      return;
    }

    const ollamaUrl = process.env.OLLAMA_URL;
    if (!process.env.GEMINI_API_KEY && ollamaUrl) {
      const ollamaPrompt = `Extract optical/eye prescription details and explain every field in simple, patient-friendly plain English. Return ONLY valid JSON matching:
{
  "patientName": string,
  "doctorOrClinic": string,
  "prescriptionDate": string,
  "recommendedLensType": string,
  "pupillaryDistance": string,
  "plainLanguageSummary": string,
  "rightEye": { "sph": string, "cyl": string, "axis": string, "add": string, "visualAcuity": string, "easyExplanation": string },
  "leftEye": { "sph": string, "cyl": string, "axis": string, "add": string, "visualAcuity": string, "easyExplanation": string },
  "medications": [{ "name": string, "dosageAndSchedule": string, "duration": string, "plainPurpose": string }],
  "doctorAdvice": [string],
  "followUpTiming": string,
  "rawExtractedText": string
}
${sampleText ? `Prescription text:\n${sampleText}` : "Extract all details from the attached prescription image."}`;

      const ollamaRes = await fetch(`${ollamaUrl.replace(/\/$/, "")}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL || "llama3.2",
          stream: false,
          format: "json",
          messages: [
            {
              role: "user",
              content: ollamaPrompt,
              ...(imageBase64 ? { images: [imageBase64] } : {}),
            },
          ],
        }),
      });
      if (!ollamaRes.ok) {
        throw new Error(`Ollama returned status ${ollamaRes.status}`);
      }
      const ollamaData = (await ollamaRes.json()) as {
        message?: { content?: string };
      };
      const parsed = JSON.parse((ollamaData.message?.content || "{}").trim());
      res.json({
        fileName: fileName || "Uploaded prescription",
        extractedAt: new Date().toISOString(),
        ...parsed,
      });
      return;
    }

    const ai = getAiClient();

    const promptText = `You are Viora's clinical prescription reader helping a patient clearly understand their eye prescription.
Analyze the provided eye prescription ${imageBase64 ? "image" : "text"} carefully and extract every visible detail.
Translate medical abbreviations (OD, OS, OU, SPH, CYL, AXIS, ADD, PD, VA, BD/OD/TDS/HS, etc.) into warm, simple, everyday language so any patient can easily understand what their prescription means.
If a field is not written on the prescription, return "Not listed" or an empty array—never invent values that are not there.`;

    const contents = imageBase64
      ? {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || "image/png",
                data: imageBase64,
              },
            },
            { text: promptText },
          ],
        }
      : `${promptText}\n\nPrescription Text:\n${sampleText}`;

    const response = await generateWithRetry(ai, {
      contents,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          "You extract optical and ophthalmic prescription details accurately and explain every term in clear, reassuring, patient-friendly plain English. Never diagnose or tell the user to change their prescribed dose without consulting their eye doctor.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            patientName: { type: Type.STRING },
            doctorOrClinic: { type: Type.STRING },
            prescriptionDate: { type: Type.STRING },
            recommendedLensType: { type: Type.STRING },
            pupillaryDistance: { type: Type.STRING },
            plainLanguageSummary: {
              type: Type.STRING,
              description: "2-3 sentence friendly overview explaining what this prescription means for everyday vision.",
            },
            rightEye: {
              type: Type.OBJECT,
              properties: {
                sph: { type: Type.STRING },
                cyl: { type: Type.STRING },
                axis: { type: Type.STRING },
                add: { type: Type.STRING },
                visualAcuity: { type: Type.STRING },
                easyExplanation: {
                  type: Type.STRING,
                  description: "Simple explanation of what the right eye numbers mean in daily life.",
                },
              },
            },
            leftEye: {
              type: Type.OBJECT,
              properties: {
                sph: { type: Type.STRING },
                cyl: { type: Type.STRING },
                axis: { type: Type.STRING },
                add: { type: Type.STRING },
                visualAcuity: { type: Type.STRING },
                easyExplanation: {
                  type: Type.STRING,
                  description: "Simple explanation of what the left eye numbers mean in daily life.",
                },
              },
            },
            medications: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  dosageAndSchedule: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  plainPurpose: {
                    type: Type.STRING,
                    description: "Easy-to-understand explanation of what this drop or medicine is used for and how to apply it safely.",
                  },
                },
              },
            },
            doctorAdvice: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            followUpTiming: { type: Type.STRING },
            rawExtractedText: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? "{}").trim());
    res.json({
      fileName: fileName || "Uploaded prescription",
      extractedAt: new Date().toISOString(),
      ...parsed,
    });
  } catch (error) {
    const friendly = extractFriendlyError(error, "Unable to extract prescription details.");
    res.status(friendly.status).json({ error: friendly.message });
  }
});

app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, history, patientContext } = req.body as {
      message?: string;
      history?: Array<{ role: "user" | "assistant"; content: string }>;
      patientContext?: string;
    };

    if (!message || !message.trim()) {
      res.status(400).json({ error: "Please enter a question." });
      return;
    }

    const ollamaUrl = process.env.OLLAMA_URL;
    if (!process.env.GEMINI_API_KEY && ollamaUrl) {
      const ollamaRes = await fetch(`${ollamaUrl.replace(/\/$/, "")}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL || "llama3.2",
          stream: false,
          messages: [
            {
              role: "system",
              content:
                "You are Viora AI, a warm, empathetic, educational eye-care companion inside the Viora patient portal. Keep responses clear and concise without diagnosing.",
            },
            ...(history || []).slice(-8),
            { role: "user", content: message.trim() },
          ],
        }),
      });
      if (!ollamaRes.ok) {
        throw new Error(`Ollama returned status ${ollamaRes.status}`);
      }
      const ollamaData = (await ollamaRes.json()) as {
        message?: { content?: string };
      };
      res.json({
        reply:
          ollamaData.message?.content ||
          "I'm sorry, I couldn't generate a response right now.",
      });
      return;
    }

    const ai = getAiClient();
    const formattedHistory = (history || [])
      .slice(-8)
      .map((item) => `${item.role === "user" ? "Patient" : "Viora AI"}: ${item.content}`)
      .join("\n");

    const prompt = [
      patientContext ? `Patient context: ${patientContext}` : "",
      formattedHistory ? `Recent conversation:\n${formattedHistory}` : "",
      `Patient question: ${message.trim()}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const response = await generateWithRetry(ai, {
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          "You are Viora AI, a warm, empathetic, educational eye-care companion inside the Viora patient portal. Explain eye-care concepts, prescription terms (like SPH, CYL, AXIS, ADD, PD), digital eye strain tips, and doctor-visit preparation questions in clear, easy-to-read plain English. Keep responses concise and well-structured without diagnosing conditions or prescribing medicines. Always remind users to seek urgent clinical care for sudden vision changes, flashes, new floaters, or eye pain.",
      },
    });

    res.json({ reply: response.text ?? "I'm sorry, I couldn't generate a response right now." });
  } catch (error) {
    const friendly = extractFriendlyError(error, "Failed to reach Viora AI.");
    res.status(friendly.status).json({ error: friendly.message });
  }
});

app.post("/api/ai/care-plan", async (req, res) => {
  try {
    const { dailyScreenTime, screenBreaks, currentDiscomfort, outdoorTime, usesGlasses } = req.body as {
      dailyScreenTime: string;
      screenBreaks: string;
      currentDiscomfort: string;
      outdoorTime: string;
      usesGlasses: string;
    };

    const prompt = `Create 4 concise, actionable, personalized daily eye-wellness checklist habits for a patient with these habits:
- Daily screen time: ${dailyScreenTime}
- Screen breaks: ${screenBreaks}
- Current discomfort: ${currentDiscomfort}
- Outdoor time: ${outdoorTime}
- Uses prescribed glasses: ${usesGlasses}

Return clear practical daily items (1 sentence each) that are motivating and safe.`;

    const ollamaUrl = process.env.OLLAMA_URL;
    if (!process.env.GEMINI_API_KEY && ollamaUrl) {
      const ollamaRes = await fetch(`${ollamaUrl.replace(/\/$/, "")}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL || "llama3.2",
          stream: false,
          format: "json",
          messages: [
            {
              role: "user",
              content: `${prompt}\n\nReturn ONLY valid JSON: { "suggestions": [string, string, string, string], "dailyFocusTip": string }`,
            },
          ],
        }),
      });
      if (!ollamaRes.ok) {
        throw new Error(`Ollama returned status ${ollamaRes.status}`);
      }
      const ollamaData = (await ollamaRes.json()) as {
        message?: { content?: string };
      };
      res.json(JSON.parse((ollamaData.message?.content || "{}").trim()));
      return;
    }

    const ai = getAiClient();

    const response = await generateWithRetry(ai, {
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          "You are Viora AI, providing practical, non-diagnostic daily eye-comfort habit suggestions tailored to the user's lifestyle.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            dailyFocusTip: { type: Type.STRING },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? "{}").trim());
    res.json(parsed);
  } catch (error) {
    const friendly = extractFriendlyError(error, "Failed to generate care suggestions.");
    res.status(friendly.status).json({ error: friendly.message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV?.trim() !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Viora server running on http://localhost:${PORT}`);
  });
}

startServer();
