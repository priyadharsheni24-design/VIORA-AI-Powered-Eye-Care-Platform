import React, { useEffect, useRef, useState } from "react";
import { Loader2, Send, Sparkles } from "lucide-react";
import type { ChatMessage, PatientProfile } from "../types/viora";

interface AiAssistantPageProps {
  messages: ChatMessage[];
  onAddMessage: (msg: ChatMessage) => void;
  profile: PatientProfile;
  focusTrigger: number;
}

const SUGGESTED_QUESTIONS = [
  "What does SPH mean in my prescription?",
  "How can I reduce digital eye strain?",
  "What should I ask during my next eye check-up?",
];

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export const AiAssistantPage: React.FC<AiAssistantPageProps> = ({
  messages,
  onAddMessage,
  profile,
  focusTrigger,
}) => {
  const [input, setInput] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [focusTrigger]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isSending]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSending) return;

    setErrorMsg("");
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    onAddMessage(userMsg);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
          patientContext: `Patient name: ${profile.fullName}. Eye history note: ${profile.eyeHistory || "None provided"}.`,
        }),
      });

      const rawText = await response.text();
      let data: { reply?: string; error?: string } = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error("Server returned an unexpected response.");
      }

      if (!response.ok) {
        throw new Error(data.error || "Unable to reach Viora AI.");
      }

      onAddMessage({
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: data.reply || "I'm sorry, I couldn't generate a response.",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong while contacting Viora AI."
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Main Chat Area */}
        <section className="lg:col-span-8 flex flex-col rounded-2xl border border-slate-200/80 bg-white/95 shadow-xs min-h-[540px]">
          <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2ECFE] text-[#5B35D5]">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Viora AI assistant
              </h2>
              <p className="text-xs text-slate-500">
                General eye-care companion &amp; visit preparation
              </p>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-6 py-5 space-y-4 max-h-[420px]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-[#5B35D5] text-white"
                      : "border border-slate-200/80 bg-slate-50/80 text-slate-800"
                  }`}
                >
                  {msg.role === "assistant"
                    ? renderFormattedText(msg.content)
                    : msg.content}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-[#5B35D5]" />
                  Viora AI is thinking...
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="mx-6 mb-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
              {errorMsg}
            </div>
          )}

          <div className="border-t border-slate-100 p-4">
            <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a general eye-care question..."
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-[#5B35D5] focus:outline-none focus:ring-2 focus:ring-[#5B35D5]/20"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5B35D5] text-white hover:bg-[#4C28B8] disabled:opacity-50 transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-2 px-1 text-[11px] text-slate-400">
              Not for emergencies, diagnosis or treatment decisions.
            </p>
          </div>
        </section>

        {/* Right Column: Suggested Questions & Care Notice */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">
              Suggested questions
            </h3>
            <div className="mt-3 space-y-2.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 hover:border-violet-200 hover:bg-[#F5F2FF] hover:text-[#4C28B8] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2D6FC] bg-[#F5F0FF] p-5">
            <h3 className="text-sm font-bold text-[#3D1D8D]">
              Care comes first
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4E2BA8]">
              Viora AI is designed to support understanding, not replace an eye-care professional. Sudden vision loss or severe eye pain needs urgent medical attention.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
