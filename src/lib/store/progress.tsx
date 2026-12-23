"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Lang, ProgressState, QuizScore } from "@/lib/types";
import { CURRICULUM } from "@/lib/curriculum/data";
import type { Level } from "@/lib/types";

const STORAGE_KEY = "isp_tracker_ai_v2";
const AI_CFG_KEY = "isp_ai_cfg_v1";

const defaultState: ProgressState = {
  completed: {},
  reminders: {},
  notes: {},
  history: {},
  quizScores: {},
  dark: false,
  lang: "fa",
};

export interface AiConfigClient {
  openrouterKey: string;
  kiloModel: string;
}

const defaultAiCfg: AiConfigClient = {
  openrouterKey: "",
  kiloModel: "meta-llama/llama-3.3-70b-instruct:free",
};

interface ProgressContextValue {
  state: ProgressState;
  aiCfg: AiConfigClient;
  setLang: (lang: Lang) => void;
  toggleDark: () => void;
  markCompleted: (topicId: string) => void;
  setNote: (topicId: string, note: string) => void;
  setReminder: (topicId: string, date: string) => void;
  setQuizScore: (topicId: string, score: QuizScore) => void;
  resetAll: () => void;
  exportJson: () => void;
  importJson: (data: Partial<ProgressState>) => void;
  setAiCfg: (cfg: Partial<AiConfigClient>) => void;
  calcStreak: () => number;
  levelProgress: (level: Level) => { total: number; done: number; pct: number };
  overallStats: () => { total: number; done: number; pct: number };
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function loadState(): ProgressState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultState, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return defaultState;
}

function loadAiCfg(): AiConfigClient {
  if (typeof window === "undefined") return defaultAiCfg;
  try {
    const raw = localStorage.getItem(AI_CFG_KEY);
    if (raw) return { ...defaultAiCfg, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return defaultAiCfg;
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProgressState>(defaultState);
  const [aiCfg, setAiCfgState] = useState<AiConfigClient>(defaultAiCfg);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadState());
    setAiCfgState(loadAiCfg());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (state.dark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "fa" ? "rtl" : "ltr";
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(AI_CFG_KEY, JSON.stringify(aiCfg));
  }, [aiCfg, hydrated]);

  const setLang = useCallback((lang: Lang) => {
    setState((s) => ({ ...s, lang }));
  }, []);

  const toggleDark = useCallback(() => {
    setState((s) => ({ ...s, dark: !s.dark }));
  }, []);

  const markCompleted = useCallback((topicId: string) => {
    setState((s) => {
      const completed = { ...s.completed };
      const history = { ...s.history };
      const today = new Date().toISOString().slice(0, 10);
      if (completed[topicId]) {
        delete completed[topicId];
      } else {
        completed[topicId] = true;
        history[today] = (history[today] || 0) + 1;
      }
      return { ...s, completed, history };
    });
  }, []);

  const setNote = useCallback((topicId: string, note: string) => {
    setState((s) => {
      const notes = { ...s.notes };
      if (note) notes[topicId] = note;
      else delete notes[topicId];
      return { ...s, notes };
    });
  }, []);

  const setReminder = useCallback((topicId: string, date: string) => {
    setState((s) => {
      const reminders = { ...s.reminders };
      if (date) reminders[topicId] = date;
      else delete reminders[topicId];
      return { ...s, reminders };
    });
  }, []);

  const setQuizScore = useCallback((topicId: string, score: QuizScore) => {
    setState((s) => ({
      ...s,
      quizScores: { ...s.quizScores, [topicId]: score },
    }));
  }, []);

  const resetAll = useCallback(() => {
    setState((s) => ({
      ...s,
      completed: {},
      reminders: {},
      notes: {},
      history: {},
      quizScores: {},
    }));
  }, []);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "isp-ai-progress.json";
    a.click();
  }, [state]);

  const importJson = useCallback((data: Partial<ProgressState>) => {
    setState((s) => ({ ...s, ...data }));
  }, []);

  const setAiCfg = useCallback((cfg: Partial<AiConfigClient>) => {
    setAiCfgState((c) => ({ ...c, ...cfg }));
  }, []);

  const calcStreak = useCallback(() => {
    const days = Object.keys(state.history).sort().reverse();
    if (!days.length) return 0;
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < days.length; i++) {
      const d = new Date(days[i]);
      const diff = Math.round((today.getTime() - d.getTime()) / 86400000);
      if (diff === i || (i === 0 && diff === 0)) streak++;
      else if (i === 0 && diff === 1) streak++;
      else break;
    }
    return streak;
  }, [state.history]);

  const levelProgress = useCallback(
    (level: Level) => {
      let total = 0;
      let done = 0;
      level.modules.forEach((m) =>
        m.topics.forEach((t) => {
          total++;
          if (state.completed[t.id]) done++;
        })
      );
      return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
    },
    [state.completed]
  );

  const overallStats = useCallback(() => {
    let total = 0;
    let done = 0;
    CURRICULUM.forEach((lvl) =>
      lvl.modules.forEach((m) =>
        m.topics.forEach((t) => {
          total++;
          if (state.completed[t.id]) done++;
        })
      )
    );
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }, [state.completed]);

  const value = useMemo(
    () => ({
      state,
      aiCfg,
      setLang,
      toggleDark,
      markCompleted,
      setNote,
      setReminder,
      setQuizScore,
      resetAll,
      exportJson,
      importJson,
      setAiCfg,
      calcStreak,
      levelProgress,
      overallStats,
    }),
    [
      state,
      aiCfg,
      setLang,
      toggleDark,
      markCompleted,
      setNote,
      setReminder,
      setQuizScore,
      resetAll,
      exportJson,
      importJson,
      setAiCfg,
      calcStreak,
      levelProgress,
      overallStats,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}
