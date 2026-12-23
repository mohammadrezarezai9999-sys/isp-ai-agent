"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { useProgress } from "@/lib/store/progress";
import { t } from "@/lib/i18n/dictionaries";
import { allTopics } from "@/lib/curriculum/data";

function SearchInner() {
  const sp = useSearchParams();
  const q = (sp.get("q") || "").trim().toLowerCase();
  const { state, markCompleted } = useProgress();
  const lang = state.lang;

  const results = q
    ? allTopics().filter(
        (tp) =>
          tp.fa.toLowerCase().includes(q) ||
          tp.en.toLowerCase().includes(q) ||
          tp.descFa.toLowerCase().includes(q) ||
          tp.descEn.toLowerCase().includes(q) ||
          (tp.ovFa || "").toLowerCase().includes(q) ||
          (tp.ovEn || "").toLowerCase().includes(q)
      )
    : [];

  return (
    <section>
      <h2 className="text-2xl font-bold mb-4">
        🔍 {t(lang, "searchResults")}
        {q ? `: “${q}”` : ""}
      </h2>
      {!results.length ? (
        <div className="text-center text-[var(--ink-muted)] py-12">
          {t(lang, "noResults")}
        </div>
      ) : (
        results.map((tp) => (
          <div key={tp.id} className="card-notebook p-3 mb-2">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                {lang === "fa" ? tp.levelFa : tp.levelEn}
              </span>
            </div>
            <div className="font-medium text-sm">
              {lang === "fa" ? tp.fa : tp.en}
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-1">
              {lang === "fa" ? tp.descFa : tp.descEn}
            </div>
            <div className="mt-2 flex gap-2 flex-wrap">
              <Link
                href={`/quiz/${tp.id}`}
                className="text-xs px-2 py-0.5 rounded bg-indigo-100 text-indigo-700"
              >
                ❓ {t(lang, "quiz")}
              </Link>
              <Link
                href={`/level/${tp.levelId}`}
                className="text-xs px-2 py-0.5 rounded bg-cyan-100 text-cyan-700"
              >
                📚
              </Link>
              <button
                onClick={() => markCompleted(tp.id)}
                className="text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-700"
              >
                {state.completed[tp.id] ? "✔" : "○"}
              </button>
            </div>
          </div>
        ))
      )}
    </section>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <SearchInner />
    </Suspense>
  );
}
