"use client";

import { useState, useEffect } from "react";
import { useProgress } from "@/lib/store/progress";
import { t } from "@/lib/i18n/dictionaries";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function AiSettingsModal({ open, onClose }: Props) {
  const { state, aiCfg, setAiCfg } = useProgress();
  const lang = state.lang;
  const [key, setKey] = useState("");
  const [model, setModel] = useState(aiCfg.kiloModel);

  useEffect(() => {
    if (open) {
      setKey(aiCfg.openrouterKey);
      setModel(aiCfg.kiloModel);
    }
  }, [open, aiCfg]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-[var(--card)] rounded-2xl p-5 w-full max-w-md shadow-2xl border border-[var(--card-border)]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-lg">⚙️ {t(lang, "settings")}</h3>
          <button onClick={onClose} className="p-2 rounded-lg bg-[var(--line)]">
            ✕
          </button>
        </div>
        <p className="text-xs text-[var(--ink-muted)] mb-3">
          {lang === "fa"
            ? "اولویت: Kilo Gateway (رایگان، بدون کلید) → سپس OpenRouter"
            : "Priority: Kilo Gateway (free, no key) → then OpenRouter"}
        </p>
        <label className="block text-sm font-medium mb-1">
          {lang === "fa" ? "کلید رایگان OpenRouter (اختیاری)" : "OpenRouter free key (optional)"}
        </label>
        <input
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="sk-or-v1-..."
          className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--card-border)] bg-[var(--paper)] mb-2"
        />
        <p className="text-[11px] text-[var(--ink-muted)] mb-3">
          {lang === "fa" ? "از " : "Get free at "}
          <a
            className="text-blue-600 underline"
            href="https://openrouter.ai/keys"
            target="_blank"
            rel="noreferrer"
          >
            openrouter.ai/keys
          </a>
        </p>
        <label className="block text-sm font-medium mb-1">
          {lang === "fa" ? "مدل Kilo (بدون کلید)" : "Kilo model (no key)"}
        </label>
        <select
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--card-border)] bg-[var(--paper)] mb-4"
        >
          <option value="meta-llama/llama-3.3-70b-instruct:free">Llama 3.3 70B free</option>
          <option value="z-ai/glm-5:free">GLM-5 free</option>
          <option value="google/gemma-3-27b-it:free">Gemma 3 27B free</option>
          <option value="deepseek/deepseek-r1-0528:free">DeepSeek R1 free</option>
        </select>
        <button
          onClick={() => {
            setAiCfg({ openrouterKey: key.trim(), kiloModel: model });
            onClose();
          }}
          className="w-full py-2.5 rounded-lg bg-[var(--accent-blue)] text-white font-bold"
        >
          {t(lang, "save")}
        </button>
      </div>
    </div>
  );
}
