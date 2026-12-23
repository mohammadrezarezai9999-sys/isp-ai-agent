"use client";

import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/lib/store/progress";
import { t } from "@/lib/i18n/dictionaries";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
}

const DEFAULT_SECONDS = 25 * 60;

export function Pomodoro({ open, onClose, title }: Props) {
  const { state } = useProgress();
  const lang = state.lang;
  const [seconds, setSeconds] = useState(DEFAULT_SECONDS);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!open) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      setRunning(false);
      setSeconds(DEFAULT_SECONDS);
    }
  }, [open]);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      return;
    }
    intervalRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          intervalRef.current = null;
          setRunning(false);
          alert(lang === "fa" ? "زمان مطالعه تمام شد!" : "Study time finished!");
          return DEFAULT_SECONDS;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, lang]);

  if (!open) return null;

  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-[var(--card)] rounded-2xl p-6 w-full max-w-sm text-center shadow-2xl border border-[var(--card-border)]">
        <h3 className="font-bold text-lg mb-2">🍅 Pomodoro</h3>
        <div className="text-sm text-[var(--ink-muted)] mb-4 truncate">{title}</div>
        <div className="text-6xl font-bold text-blue-600 mb-4 ltr-num tracking-wider">
          {m}:{s}
        </div>
        <div className="flex justify-center gap-2">
          <button
            onClick={() => setRunning(true)}
            disabled={running}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white font-bold disabled:opacity-50"
          >
            Start
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setSeconds(DEFAULT_SECONDS);
            }}
            className="px-4 py-2 rounded-lg bg-[var(--line)] font-bold"
          >
            Reset
          </button>
          <button
            onClick={() => {
              setRunning(false);
              onClose();
            }}
            className="px-4 py-2 rounded-lg bg-red-500 text-white font-bold"
          >
            ✕
          </button>
        </div>
        <p className="text-[10px] text-[var(--ink-muted)] mt-3">
          {t(lang, "pomodoro")} · 25:00
        </p>
      </div>
    </div>
  );
}
