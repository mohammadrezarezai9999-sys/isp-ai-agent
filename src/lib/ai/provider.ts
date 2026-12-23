import type { ChatMessage, Lang } from "@/lib/types";
import { systemPrompt } from "@/lib/ai/prompts";

const KILO_URL = "https://ai-gateway.kilo.ai/api/v1/chat/completions";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const DEFAULT_KILO_MODELS = [
  "meta-llama/llama-3.3-70b-instruct:free",
  "z-ai/glm-5:free",
  "google/gemma-3-27b-it:free",
  "deepseek/deepseek-r1-0528:free",
];

export interface ProviderResult {
  text: string;
  provider: string;
}

async function callOpenAICompatible(
  url: string,
  headers: Record<string, string>,
  body: object
): Promise<string | null> {
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
    });
    if (!r.ok) return null;
    const data = (await r.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = data.choices?.[0]?.message?.content;
    if (text && text.length > 15) return text;
    return null;
  } catch {
    return null;
  }
}

/**
 * Cascade: Kilo (free, no key, geo-friendly) → OpenRouter (optional key).
 */
export async function chatCompletion(opts: {
  messages: ChatMessage[];
  lang?: Lang;
  system?: string;
  temperature?: number;
  max_tokens?: number;
  openrouterKey?: string;
  openrouterModel?: string;
  kiloModel?: string;
}): Promise<ProviderResult> {
  const lang = opts.lang ?? "fa";
  const system = opts.system ?? systemPrompt(lang);
  const fullMessages = [{ role: "system" as const, content: system }, ...opts.messages];
  const temperature = opts.temperature ?? 0.45;
  const max_tokens = opts.max_tokens ?? 2500;

  // 1) Kilo Gateway — free, no API key
  const kiloModels = [
    opts.kiloModel || DEFAULT_KILO_MODELS[0],
    ...DEFAULT_KILO_MODELS.filter((m) => m !== opts.kiloModel),
  ];
  for (const model of kiloModels) {
    const text = await callOpenAICompatible(
      KILO_URL,
      {},
      { model, messages: fullMessages, max_tokens, temperature }
    );
    if (text) {
      return { text, provider: `Kilo/${model.split("/").pop()}` };
    }
  }

  // 2) OpenRouter — optional free key
  const orKey =
    opts.openrouterKey?.trim() || process.env.OPENROUTER_API_KEY?.trim();
  if (orKey) {
    const text = await callOpenAICompatible(
      OPENROUTER_URL,
      {
        Authorization: `Bearer ${orKey}`,
        "HTTP-Referer": "https://isp-ai-agent.local",
        "X-Title": "ISP Learning Agent",
      },
      {
        model: opts.openrouterModel || "openrouter/free",
        messages: fullMessages,
        max_tokens,
        temperature,
      }
    );
    if (text) {
      return { text, provider: "OpenRouter" };
    }
  }

  const fallback =
    lang === "fa"
      ? "⚠️ مدل در دسترس نیست.\n\nپیشنهاد:\n1) چند ثانیه صبر کنید و دوباره بزنید (Kilo محدودیت نرخ دارد)\n2) در تنظیمات یک کلید رایگان OpenRouter بگذارید (openrouter.ai — بدون کارت)\n3) متغیر محیطی OPENROUTER_API_KEY را روی سرور تنظیم کنید"
      : "⚠️ No model responded.\n\nTry:\n1) Wait and retry (Kilo rate limits)\n2) Add a free OpenRouter key in Settings (openrouter.ai — no card)\n3) Set OPENROUTER_API_KEY on the server";

  return { text: fallback, provider: "none" };
}
