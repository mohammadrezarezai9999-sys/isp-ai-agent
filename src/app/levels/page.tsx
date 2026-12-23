"use client";

import Link from "next/link";
import { useProgress } from "@/lib/store/progress";
import { t } from "@/lib/i18n/dictionaries";
import { CURRICULUM } from "@/lib/curriculum/data";

export default function LevelsPage() {
  const { state, levelProgress } = useProgress();
  const lang = state.lang;

  const current = CURRICULUM.find((lvl) => {
    const p = levelProgress(lvl);
    return p.done < p.total;
  });

  const totalTopics = CURRICULUM.reduce(
    (acc, lvl) =>
      acc + lvl.modules.reduce((a, m) => a + m.topics.length, 0),
    0
  );
  const doneTopics = CURRICULUM.reduce(
    (acc, lvl) =>
      acc +
      lvl.modules.reduce(
        (a, m) => a + m.topics.filter((tp) => state.completed[tp.id]).length,
        0
      ),
    0
  );

  return (
    <section>
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
          <span>📚</span>
          <span className="ink-underline">{t(lang, "levels")}</span>
        </h2>
        <p className="text-sm text-[var(--ink-muted)]">
          {lang === "fa"
            ? `${doneTopics} از ${totalTopics} موضوع تکمیل شده · ${CURRICULUM.length} مرحله`
            : `${doneTopics} of ${totalTopics} topics done · ${CURRICULUM.length} levels`}
        </p>
        <div className="w-full bg-[var(--line)] rounded-full h-2 mt-3">
          <div
            className="bg-gradient-to-r from-blue-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
            style={{
              width: `${totalTopics ? Math.round((doneTopics / totalTopics) * 100) : 0}%`,
            }}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {CURRICULUM.map((lvl, idx) => {
          const p = levelProgress(lvl);
          const isCurrent = current?.id === lvl.id;
          const isDone = p.pct === 100;
          return (
            <Link
              key={lvl.id}
              href={`/level/${lvl.id}`}
              className={`card-notebook p-4 block hover:shadow-md transition border ${
                isCurrent
                  ? "border-blue-500 shadow-md ring-1 ring-blue-300"
                  : isDone
                    ? "border-emerald-400"
                    : "border-[var(--card-border)]"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-3xl shrink-0">{lvl.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-[10px] font-bold text-[var(--ink-muted)] uppercase tracking-wide">
                      {t(lang, "level")} {idx + 1}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] bg-blue-500 text-white px-2 py-0.5 rounded-full">
                        {t(lang, "current")}
                      </span>
                    )}
                    {isDone && (
                      <span className="text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded-full">
                        ✓
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-base truncate">
                    {lang === "fa" ? lvl.titleFa : lvl.titleEn}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] mt-1">
                    {lvl.modules.length}{" "}
                    {lang === "fa" ? "ماژول" : "modules"} · {p.total}{" "}
                    {lang === "fa" ? "موضوع" : "topics"}
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="flex-1 bg-[var(--line)] rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all ${
                          isDone
                            ? "bg-emerald-500"
                            : "bg-gradient-to-r from-blue-500 to-emerald-500"
                        }`}
                        style={{ width: `${p.pct}%` }}
                      />
                    </div>
                    <span
                      className={`text-xs font-bold shrink-0 ${
                        isDone ? "text-emerald-600" : "text-blue-600"
                      }`}
                    >
                      {p.pct}%
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-1">
                    {p.done} / {p.total} {t(lang, "completed")}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
