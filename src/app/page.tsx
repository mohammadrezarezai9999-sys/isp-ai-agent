"use client";

import Link from "next/link";
import { useProgress } from "@/lib/store/progress";
import { t } from "@/lib/i18n/dictionaries";
import { CURRICULUM } from "@/lib/curriculum/data";

export default function DashboardPage() {
  const { state, overallStats, levelProgress, calcStreak } = useProgress();
  const lang = state.lang;
  const stats = overallStats();
  const streak = calcStreak();
  const current = CURRICULUM.find((lvl) => {
    const p = levelProgress(lvl);
    return p.done < p.total;
  });

  return (
    <section>
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <span>📊</span>
        <span className="ink-underline">{t(lang, "dashboard")}</span>
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: t(lang, "totalTopics"), value: stats.total, color: "text-blue-600" },
          { label: t(lang, "completed"), value: stats.done, color: "text-emerald-600" },
          { label: t(lang, "progress"), value: `${stats.pct}%`, color: "text-amber-600" },
          { label: t(lang, "streak"), value: streak, color: "text-pink-600" },
        ].map((s) => (
          <div key={s.label} className="card-notebook p-4">
            <div className="text-xs text-[var(--ink-muted)]">{s.label}</div>
            <div className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card-notebook p-4 mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span>{t(lang, "overallProgress")}</span>
          <span className="font-bold">{stats.pct}%</span>
        </div>
        <div className="w-full bg-[var(--line)] rounded-full h-3">
          <div
            className="bg-gradient-to-r from-blue-500 to-emerald-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${stats.pct}%` }}
          />
        </div>
      </div>

      <div className="rounded-xl p-4 text-white mb-6 shadow-lg bg-gradient-to-l from-indigo-500 to-blue-600">
        <h3 className="font-bold text-lg mb-1">🤖 {t(lang, "aiAgentTitle")}</h3>
        <p className="text-sm opacity-90 mb-3">{t(lang, "aiAgentDesc")}</p>
        <button
          onClick={() =>
            window.__openAgent?.()
          }
          className="px-4 py-2 bg-white text-blue-700 font-bold rounded-lg text-sm hover:bg-blue-50"
        >
          💬 {t(lang, "openAgent")}
        </button>
      </div>

      <div className="card-notebook p-4 mb-6">
        <h3 className="font-bold mb-2 flex items-center gap-2">
          <span>🗺️</span>
          <span>{t(lang, "ispArch")}</span>
        </h3>
        <pre className="diagram text-xs bg-[var(--paper)] p-3 rounded-lg text-[var(--ink-muted)]">
{`                 INTERNET
                    |
             Upstream Provider
                    |
                 BGP
                    |
          +---------+---------+
          |                   |
       Core Router        Core Router
          |                   |
       OSPF/ISIS           OSPF/ISIS
          |                   |
         MPLS ------------ MPLS
          |
       BNG/BRAS
          |
     Authentication
          |
   RADIUS / AAA
          |
      Customers`}
        </pre>
      </div>

      <h3 className="font-bold mb-3 text-lg">{t(lang, "levelProgress")}</h3>
      <div className="space-y-2">
        {CURRICULUM.map((lvl) => {
          const p = levelProgress(lvl);
          const isCurrent = current?.id === lvl.id;
          return (
            <Link
              key={lvl.id}
              href={`/level/${lvl.id}`}
              className={`block card-notebook p-3 cursor-pointer hover:shadow-md transition ${
                isCurrent ? "border-blue-500 shadow-md" : ""
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{lvl.icon}</span>
                  <span className="font-medium text-sm">
                    {lang === "fa" ? lvl.titleFa : lvl.titleEn}
                  </span>
                  {isCurrent && (
                    <span className="text-[10px] bg-blue-500 text-white px-2 py-0.5 rounded-full">
                      {t(lang, "current")}
                    </span>
                  )}
                </div>
                <span
                  className={`text-xs font-bold ${
                    p.pct === 100 ? "text-emerald-600" : "text-blue-600"
                  }`}
                >
                  {p.pct}%
                </span>
              </div>
              <div className="w-full bg-[var(--line)] rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-emerald-500 h-2 rounded-full"
                  style={{ width: `${p.pct}%` }}
                />
              </div>
              <div className="text-xs text-[var(--ink-muted)] mt-1">
                {p.done} / {p.total} {t(lang, "completed")}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
