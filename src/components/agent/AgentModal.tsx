"use client";

import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/lib/store/progress";
import { t } from "@/lib/i18n/dictionaries";
import { findTopic } from "@/lib/curriculum/data";
import type { AgentMode } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
  topicId: string | null;
}

interface Bubble {
  role: "user" | "assistant";
  text: string;
}

export function AgentModal({ open, onClose, topicId }: Props) {
  const { state, aiCfg } = useProgress();
  const lang = state.lang;
  const topic = topicId ? findTopic(topicId) : null;
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setBubbles([
        {
          role: "assistant",
          text:
            lang === "fa"
              ? "سلام! من ایجنت ISP هستم. یک دکمه سریع بزن یا سؤال بپرس."
              : "Hi! I am the ISP agent. Use a quick button or type a question.",
        },
      ]);
      setInput("");
    }
  }, [open, topicId, lang]);

  useEffect(() => {
    if (panelRef.current) {
      panelRef.current.scrollTop = panelRef.current.scrollHeight;
    }
  }, [bubbles]);

  async function callChat(messages: { role: string; content: string }[], mode?: AgentMode) {
    setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages,
          mode,
          topicId: topicId || undefined,
          lang,
          openrouterKey: aiCfg.openrouterKey || undefined,
          kiloModel: aiCfg.kiloModel,
        }),
      });
      const data = await res.json();
      setBubbles((b) => [
        ...b.filter((x) => x.text !== t(lang, "loading") + "…"),
        { role: "assistant", text: data.text || data.error || "Error" },
      ]);
    } catch (e) {
      setBubbles((b) => [
        ...b.filter((x) => x.text !== t(lang, "loading") + "…"),
        { role: "assistant", text: String(e) },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function quick(mode: AgentMode) {
    if (!topic && mode !== "explain") {
      setBubbles((b) => [
        ...b,
        {
          role: "assistant",
          text:
            lang === "fa"
              ? "ابتدا یک موضوع را از مسیر یادگیری انتخاب کنید یا سؤال آزاد بپرسید."
              : "Pick a topic from the learning path first, or ask a free question.",
        },
      ]);
      return;
    }
    const labels: Record<AgentMode, string> = {
      explain: "توضیح کامل",
      commands: "دستورات",
      realworld: "مثال واقعی",
      troubleshoot: "عیب‌یابی",
      quiz: "۳ سؤال",
    };
    setBubbles((b) => [
      ...b,
      { role: "user", text: labels[mode] },
      { role: "assistant", text: t(lang, "loading") + "…" },
    ]);
    await callChat([], mode);
  }

  async function send() {
    const q = input.trim();
    if (!q || loading) return;
    setInput("");
    setBubbles((b) => [
      ...b,
      { role: "user", text: q },
      { role: "assistant", text: t(lang, "loading") + "…" },
    ]);
    await callChat([{ role: "user", content: q }]);
  }

  if (!open) return null;

  const contextLabel = topic
    ? lang === "fa"
      ? `موضوع: ${topic.fa}`
      : `Topic: ${topic.en}`
    : lang === "fa"
      ? "عمومی — هر سؤالی بپرس"
      : "General — ask anything";

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-[var(--card)] w-full sm:max-w-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[92vh] border border-[var(--card-border)]">
        <div className="flex items-center justify-between p-4 border-b border-[var(--card-border)]">
          <div>
            <h3 className="font-bold text-lg">🤖 {t(lang, "aiAgentTitle")}</h3>
            <p className="text-xs text-[var(--ink-muted)]">{contextLabel}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-[var(--line)]">
            ✕
          </button>
        </div>
        <div
          ref={panelRef}
          className="flex-1 overflow-y-auto p-4 space-y-3 scroll-thin max-h-[min(70vh,520px)] bg-[var(--paper)]"
        >
          {bubbles.map((b, i) => (
            <div
              key={i}
              className={`ai-bubble flex ${b.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                  b.role === "user"
                    ? "bg-[var(--accent-blue)] text-white"
                    : "bg-[var(--card)] border border-[var(--card-border)]"
                }`}
              >
                {b.text}
              </div>
            </div>
          ))}
        </div>
        <div className="p-3 border-t border-[var(--card-border)] space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["explain", "📘 توضیح کامل"],
                ["commands", "💻 دستورات"],
                ["realworld", "🌍 مثال واقعی"],
                ["troubleshoot", "🔧 عیب‌یابی"],
                ["quiz", "❓ ۳ سؤال"],
              ] as [AgentMode, string][]
            ).map(([m, label]) => (
              <button
                key={m}
                disabled={loading}
                onClick={() => quick(m)}
                className="text-xs px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 disabled:opacity-50"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder={t(lang, "askAgent")}
              className="flex-1 px-3 py-2 text-sm rounded-lg border border-[var(--card-border)] bg-[var(--card)] focus:ring-2 focus:ring-[var(--accent-blue)] outline-none"
            />
            <button
              onClick={send}
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-[var(--accent-blue)] text-white font-bold text-sm disabled:opacity-50"
            >
              ➤
            </button>
          </div>
          <p className="text-[10px] text-[var(--ink-muted)] text-center">
            Kilo Gateway (رایگان، بدون کلید) · OpenRouter اختیاری
          </p>
        </div>
      </div>
    </div>
  );
}
