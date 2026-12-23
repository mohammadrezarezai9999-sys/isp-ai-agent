"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useProgress } from "@/lib/store/progress";
import { t } from "@/lib/i18n/dictionaries";
import { CURRICULUM } from "@/lib/curriculum/data";
import { useCallback, useEffect, useState } from "react";
import { AgentModal } from "@/components/agent/AgentModal";
import { AiSettingsModal } from "@/components/agent/AiSettingsModal";
import { Pomodoro } from "@/components/ui/Pomodoro";

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    state,
    setLang,
    toggleDark,
    levelProgress,
    exportJson,
    importJson,
    resetAll,
  } = useProgress();
  const lang = state.lang;
  const pathname = usePathname() ?? "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [agentTopicId, setAgentTopicId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pomoOpen, setPomoOpen] = useState(false);
  const [pomoTitle, setPomoTitle] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [themeAnimating, setThemeAnimating] = useState(false);

  // restore sidebar preference
  useEffect(() => {
    try {
      const v = localStorage.getItem("isp_sidebar_collapsed");
      if (v === "1") setSidebarCollapsed(true);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("isp_sidebar_collapsed", sidebarCollapsed ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [sidebarCollapsed]);

  const openAgent = useCallback((topicId?: string | null) => {
    setAgentTopicId(topicId ?? null);
    setAgentOpen(true);
  }, []);

  const openPomo = useCallback((title: string) => {
    setPomoTitle(title);
    setPomoOpen(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.__openAgent = openAgent;
    window.__openPomo = openPomo;
    return () => {
      delete window.__openAgent;
      delete window.__openPomo;
    };
  }, [openAgent, openPomo]);

  function handleImport() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(String(ev.target?.result || "{}"));
          importJson(data);
          alert(lang === "fa" ? "پیشرفت وارد شد." : "Progress imported.");
        } catch (err) {
          alert("Error: " + (err as Error).message);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  function doSearch(q: string) {
    const trimmed = q.trim();
    if (trimmed) {
      window.location.href = `/search?q=${encodeURIComponent(trimmed)}`;
    }
  }

  function handleThemeToggle() {
    if (themeAnimating) return;
    setThemeAnimating(true);
    // animation runs then we flip theme mid-way for cinematic feel
    window.setTimeout(() => {
      toggleDark();
    }, 380);
    window.setTimeout(() => {
      setThemeAnimating(false);
    }, 900);
  }

  const isDark = state.dark;

  return (
    <div className={`min-h-screen flex flex-col relative ${themeAnimating ? "theme-switching" : ""}`}>
      {/* Cinematic theme overlay */}
      {themeAnimating && (
        <div className="theme-sky-overlay" aria-hidden>
          <div className={`celestial sun ${isDark ? "sun-rise" : "sun-set"}`}>
            <div className="sun-core" />
            <div className="sun-glow" />
          </div>
          <div className={`celestial moon ${isDark ? "moon-set" : "moon-rise"}`}>
            <div className="moon-core" />
            <div className="moon-glow" />
          </div>
        </div>
      )}

      {/* Top bar — glass */}
      <header className="sticky top-0 z-30 glass-panel border-b border-white/20 dark:border-white/10">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-4 py-2 flex items-center gap-2 flex-wrap">
          <button
            className="lg:hidden p-2 rounded-xl glass-chip text-sm"
            onClick={() => setMenuOpen(true)}
            aria-label="menu"
          >
            ☰
          </button>
          {/* desktop sidebar toggle */}
          <button
            className="hidden lg:inline-flex p-2 rounded-xl glass-chip text-sm hover:bg-white/30 transition"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label="toggle sidebar"
            title={sidebarCollapsed ? "Expand" : "Collapse"}
          >
            {sidebarCollapsed ? "»" : "«"}
          </button>
          <Link
            href="/"
            className="font-bold text-base sm:text-lg flex items-center gap-2"
          >
            <span className="text-2xl">🌐</span>
            <span className="ink-underline hidden sm:inline">
              {t(lang, "appTitle")}
            </span>
          </Link>
          <div className="flex-1" />
          <div className="relative hidden sm:block">
            <input
              type="search"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder={t(lang, "searchPh")}
              className="w-48 lg:w-64 px-3 py-1.5 text-sm rounded-xl glass-input focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]"
              onKeyDown={(e) => {
                if (e.key === "Enter") doSearch(searchQ);
              }}
            />
          </div>
          <button
            onClick={() => setLang(lang === "fa" ? "en" : "fa")}
            className="px-3 py-1.5 text-xs font-bold rounded-xl bg-[var(--accent-blue)] text-white hover:opacity-90 transition shadow-sm"
          >
            {t(lang, "lang")}
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            className="px-2.5 py-1.5 text-xs rounded-xl glass-chip font-bold"
            title={t(lang, "settings")}
          >
            ⚙️
          </button>
          {/* Animated theme toggle */}
          <button
            onClick={handleThemeToggle}
            className="theme-toggle-btn"
            aria-label="toggle theme"
            disabled={themeAnimating}
          >
            <span className={`toggle-track ${isDark ? "is-dark" : "is-light"}`}>
              <span className="toggle-sun" aria-hidden>
                ☀️
              </span>
              <span className="toggle-moon" aria-hidden>
                🌙
              </span>
              <span className="toggle-thumb" />
            </span>
          </button>
        </div>
        <div className="sm:hidden px-3 pb-2">
          <input
            type="search"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder={t(lang, "searchPh")}
            className="w-full px-3 py-1.5 text-sm rounded-xl glass-input"
            onKeyDown={(e) => {
              if (e.key === "Enter") doSearch(searchQ);
            }}
          />
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto flex w-full flex-1">
        {/* Desktop glass sidebar */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 sticky top-14 h-[calc(100vh-56px)] transition-all duration-300 ease-out ${
            sidebarCollapsed ? "w-16" : "w-72"
          }`}
        >
          <div className="m-2 flex-1 overflow-hidden rounded-2xl glass-sidebar flex flex-col">
            <nav className="p-2 space-y-1 overflow-y-auto scroll-thin flex-1">
              <SideLink
                href="/"
                active={pathname === "/"}
                icon="📊"
                label={t(lang, "dashboard")}
                collapsed={sidebarCollapsed}
              />
              <SideLink
                href="/levels"
                active={pathname === "/levels"}
                icon="📚"
                label={t(lang, "levels")}
                collapsed={sidebarCollapsed}
              />
              <button
                onClick={() => openAgent(null)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-indigo-700 dark:text-indigo-300 hover:bg-white/40 dark:hover:bg-white/10 transition ${
                  sidebarCollapsed ? "justify-center" : ""
                }`}
                title={t(lang, "aiAgentTitle")}
              >
                <span>🤖</span>
                {!sidebarCollapsed && <span>{t(lang, "aiAgentTitle")}</span>}
              </button>

              {!sidebarCollapsed && (
                <div className="text-[10px] font-bold text-[var(--ink-muted)] uppercase px-3 mt-3 mb-1 tracking-wider">
                  {t(lang, "levels")}
                </div>
              )}
              {CURRICULUM.map((lvl) => {
                const p = levelProgress(lvl);
                return (
                  <Link
                    key={lvl.id}
                    href={`/level/${lvl.id}`}
                    title={lang === "fa" ? lvl.titleFa : lvl.titleEn}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm hover:bg-white/40 dark:hover:bg-white/10 transition ${
                      pathname === `/level/${lvl.id}`
                        ? "bg-blue-500/15 ring-1 ring-blue-400/40"
                        : ""
                    } ${sidebarCollapsed ? "justify-center" : ""}`}
                  >
                    <span className="shrink-0">{lvl.icon}</span>
                    {!sidebarCollapsed && (
                      <>
                        <span className="flex-1 truncate">
                          {lang === "fa" ? lvl.titleFa : lvl.titleEn}
                        </span>
                        <span className="text-[10px] text-[var(--ink-muted)] tabular-nums">
                          {p.pct}%
                        </span>
                      </>
                    )}
                  </Link>
                );
              })}
            </nav>
            {!sidebarCollapsed && (
              <div className="p-2 border-t border-white/20 dark:border-white/10 space-y-1.5">
                <button
                  onClick={exportJson}
                  className="w-full text-xs px-3 py-2 rounded-xl glass-chip hover:bg-white/40 transition"
                >
                  ⬇️ {t(lang, "exportJson")}
                </button>
                <button
                  onClick={handleImport}
                  className="w-full text-xs px-3 py-2 rounded-xl glass-chip hover:bg-white/40 transition"
                >
                  ⬆️ {t(lang, "importJson")}
                </button>
                <button
                  onClick={() => {
                    if (confirm(t(lang, "resetConfirm"))) resetAll();
                  }}
                  className="w-full text-xs px-3 py-2 rounded-xl bg-red-500/90 text-white hover:bg-red-600 transition"
                >
                  🗑️ {t(lang, "resetProgress")}
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile drawer */}
        {menuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <aside
              className="w-72 h-full glass-sidebar-solid overflow-y-auto scroll-thin p-3 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-3">
                <span className="font-bold">{t(lang, "menu")}</span>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="p-2 rounded-xl glass-chip"
                >
                  ✕
                </button>
              </div>
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm hover:bg-white/30"
              >
                📊 {t(lang, "dashboard")}
              </Link>
              <Link
                href="/levels"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm hover:bg-white/30"
              >
                📚 {t(lang, "levels")}
              </Link>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  openAgent(null);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-indigo-700"
              >
                🤖 {t(lang, "aiAgentTitle")}
              </button>
              <div className="text-[10px] font-bold text-[var(--ink-muted)] uppercase px-3 mt-3 mb-1">
                {t(lang, "levels")}
              </div>
              {CURRICULUM.map((lvl) => (
                <Link
                  key={lvl.id}
                  href={`/level/${lvl.id}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm hover:bg-white/30"
                >
                  {lvl.icon} {lang === "fa" ? lvl.titleFa : lvl.titleEn}
                </Link>
              ))}
              <div className="mt-4 pt-4 border-t border-white/20 space-y-2">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    exportJson();
                  }}
                  className="w-full text-xs px-3 py-2 rounded-xl glass-chip"
                >
                  ⬇️ {t(lang, "exportJson")}
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    handleImport();
                  }}
                  className="w-full text-xs px-3 py-2 rounded-xl glass-chip"
                >
                  ⬆️ {t(lang, "importJson")}
                </button>
              </div>
            </aside>
          </div>
        )}

        <main className="flex-1 p-3 sm:p-6 min-w-0 pb-24 lg:pb-6">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav — glass */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 glass-panel border-t border-white/20 dark:border-white/10 flex justify-around py-2 safe-bottom">
        <Link
          href="/"
          className="flex flex-col items-center text-xs gap-0.5 px-3 py-1 rounded-lg"
        >
          <span className="text-lg">📊</span>
          <span>{t(lang, "home")}</span>
        </Link>
        <Link
          href="/levels"
          className="flex flex-col items-center text-xs gap-0.5 px-3 py-1 rounded-lg"
        >
          <span className="text-lg">📚</span>
          <span>{t(lang, "levels")}</span>
        </Link>
        <button
          onClick={() => openAgent(null)}
          className="flex flex-col items-center text-xs gap-0.5 px-3 py-1 rounded-lg"
        >
          <span className="text-lg">🤖</span>
          <span>{t(lang, "agent")}</span>
        </button>
        <button
          onClick={() => setLang(lang === "fa" ? "en" : "fa")}
          className="flex flex-col items-center text-xs gap-0.5 px-3 py-1 rounded-lg"
        >
          <span className="text-lg">🌐</span>
          <span>{t(lang, "lang")}</span>
        </button>
      </nav>

      <AgentModal
        open={agentOpen}
        onClose={() => setAgentOpen(false)}
        topicId={agentTopicId}
      />
      <AiSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
      <Pomodoro
        open={pomoOpen}
        onClose={() => setPomoOpen(false)}
        title={pomoTitle}
      />
    </div>
  );
}

function SideLink({
  href,
  active,
  icon,
  label,
  collapsed,
}: {
  href: string;
  active: boolean;
  icon: string;
  label: string;
  collapsed: boolean;
}) {
  return (
    <Link
      href={href}
      title={label}
      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium hover:bg-white/40 dark:hover:bg-white/10 transition ${
        active ? "bg-blue-500/15 ring-1 ring-blue-400/40" : ""
      } ${collapsed ? "justify-center" : ""}`}
    >
      <span>{icon}</span>
      {!collapsed && <span>{label}</span>}
    </Link>
  );
}
