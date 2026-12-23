"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useProgress } from "@/lib/store/progress";
import { t } from "@/lib/i18n/dictionaries";
import { findLevel } from "@/lib/curriculum/data";
import { useState } from "react";
import type { Topic } from "@/lib/types";

export default function LevelPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { state, markCompleted, setNote, setReminder, levelProgress } =
    useProgress();
  const lang = state.lang;
  const lvl = findLevel(id);
  const [openNotes, setOpenNotes] = useState<Record<string, boolean>>({});

  if (!lvl) {
    return (
      <div className="text-center py-12">
        <p>Level not found</p>
        <Link href="/" className="text-blue-600 underline">
          {t(lang, "back")}
        </Link>
      </div>
    );
  }

  const p = levelProgress(lvl);

  function topicTitle(tp: Topic) {
    return lang === "fa" ? tp.fa : tp.en;
  }

  return (
    <section>
      <button
        onClick={() => router.push("/")}
        className="mb-4 text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
      >
        ← {t(lang, "back")}
      </button>

      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">{lvl.icon}</span>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold ink-underline">
              {lang === "fa" ? lvl.titleFa : lvl.titleEn}
            </h2>
            <div className="text-sm text-[var(--ink-muted)]">
              {t(lang, "level")} — {p.done}/{p.total} {t(lang, "completed")}
            </div>
          </div>
        </div>
        <div className="w-full bg-[var(--line)] rounded-full h-2 mt-2">
          <div
            className="bg-gradient-to-r from-blue-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${p.pct}%` }}
          />
        </div>
      </div>

      {lvl.diagram && (
        <div className="card-notebook p-4 mb-4">
          <h3 className="font-bold mb-2 text-sm">🗺️ {t(lang, "diagram")}</h3>
          <pre className="diagram text-xs bg-[var(--paper)] p-3 rounded-lg">
            {lvl.diagram}
          </pre>
        </div>
      )}

      {lvl.modules.map((mod, mi) => {
        const mTotal = mod.topics.length;
        const mDone = mod.topics.filter((tp) => state.completed[tp.id]).length;
        const mPct = mTotal ? Math.round((mDone / mTotal) * 100) : 0;
        return (
          <details key={mi} className="card-notebook mb-3 group" open={mi === 0}>
            <summary className="p-4 flex items-center justify-between cursor-pointer list-none select-none">
              <div className="flex items-center gap-2">
                <span className="text-lg">📦</span>
                <span className="font-bold">
                  {lang === "fa" ? mod.titleFa : mod.titleEn}
                </span>
                <span className="text-xs text-[var(--ink-muted)]">
                  ({mDone}/{mTotal})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-16 bg-[var(--line)] rounded-full h-1.5">
                  <div
                    className="bg-blue-500 h-1.5 rounded-full transition-all"
                    style={{ width: `${mPct}%` }}
                  />
                </div>
                <span className="text-xs font-bold">{mPct}%</span>
              </div>
            </summary>
            <div className="p-2 sm:p-4 pt-0 space-y-3">
              {mod.topics.map((tp) => {
                const done = !!state.completed[tp.id];
                const score = state.quizScores[tp.id];
                return (
                  <div
                    key={tp.id}
                    className={`border border-[var(--card-border)] rounded-lg p-3 transition hover:border-blue-300 ${
                      done ? "bg-emerald-50/80 dark:bg-emerald-900/20" : ""
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() => markCompleted(tp.id)}
                        className="mt-1 w-4 h-4 accent-emerald-600 cursor-pointer shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div
                          className={`font-medium text-sm ${
                            done ? "line-through text-[var(--ink-muted)]" : ""
                          }`}
                        >
                          {topicTitle(tp)}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] mt-1">
                          {lang === "fa" ? tp.descFa : tp.descEn}
                        </div>
                        <div className="mt-2 p-2 bg-[var(--paper)] rounded text-xs border-s-2 border-blue-400 notebook-margin-sm">
                          <span className="font-bold">
                            📘 {t(lang, "overview")}:
                          </span>{" "}
                          {lang === "fa" ? tp.ovFa : tp.ovEn}
                        </div>
                        <div className="mt-2 p-2 bg-amber-50 dark:bg-amber-900/20 rounded text-xs border-s-2 border-amber-400">
                          <span className="font-bold">
                            🛠 {t(lang, "practical")}:
                          </span>{" "}
                          {lang === "fa" ? tp.prFa : tp.prEn}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
                          <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-700">
                            ⏱ {tp.hrs} {t(lang, "hours")}
                          </span>
                          <a
                            href={lang === "fa" ? tp.vFa : tp.vEn}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-0.5 rounded bg-red-100 dark:bg-red-900/40 text-red-700 hover:opacity-80"
                          >
                            ▶{" "}
                            {lang === "fa"
                              ? t(lang, "videoFa")
                              : t(lang, "videoEn")}
                          </a>
                          <a
                            href={lang === "fa" ? tp.wsFa : tp.wsEn}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-900/40 text-purple-700 hover:opacity-80"
                          >
                            🧪 {t(lang, "workshop")}
                          </a>
                          <Link
                            href={`/quiz/${tp.id}`}
                            className="px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 font-bold hover:opacity-80"
                          >
                            ❓ {t(lang, "quiz")}
                            {score ? ` (${score.pct}%)` : ""}
                          </Link>
                          <button
                            onClick={() => window.__openAgent?.(tp.id)}
                            className="px-2 py-0.5 rounded bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 hover:opacity-80"
                          >
                            🤖 {t(lang, "askAI")}
                          </button>
                          <input
                            type="date"
                            value={state.reminders[tp.id] || ""}
                            onChange={(e) =>
                              setReminder(tp.id, e.target.value)
                            }
                            className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-700 border border-blue-200 text-xs"
                            title={t(lang, "reminder")}
                          />
                          <button
                            onClick={() =>
                              window.__openPomo?.(topicTitle(tp))
                            }
                            className="px-2 py-0.5 rounded bg-pink-100 dark:bg-pink-900/40 text-pink-700 hover:opacity-80"
                            title={t(lang, "pomodoro")}
                          >
                            🍅
                          </button>
                          <button
                            onClick={() =>
                              setOpenNotes((o) => ({
                                ...o,
                                [tp.id]: !o[tp.id],
                              }))
                            }
                            className="px-2 py-0.5 rounded bg-[var(--line)] hover:opacity-80"
                          >
                            📝
                          </button>
                        </div>
                        {openNotes[tp.id] && (
                          <textarea
                            defaultValue={state.notes[tp.id] || ""}
                            onBlur={(e) => setNote(tp.id, e.target.value)}
                            rows={2}
                            placeholder={`${t(lang, "notes")}...`}
                            className="w-full text-xs p-2 rounded border border-[var(--card-border)] bg-[var(--paper)] mt-2 focus:ring-2 focus:ring-blue-400 outline-none"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </details>
        );
      })}
    </section>
  );
}
