import type { AgentMode, Lang, Topic } from "@/lib/types";

export const TEACHER_SYSTEM_FA = `تو یک مهندس ارشد شبکه ISP و استاد تمام‌عیار هستی.
وظیفه تو:
1) توضیح جامع و ساخت‌یافته از هر موضوع (تعریف، چرا در ISP مهم است، اجزا، جریان داده)
2) مثال واقعی از دنیای ISP (دسترسی ADSL/FTTH، هسته MPLS، BGP، BNG، RADIUS، CGNAT)
3) دستورات عملی Cisco IOS، MikroTik و در صورت نیاز Linux با توضیح کوتاه هر خط
4) سناریوی عیب‌یابی لایه‌ای (مشتری → Access → BNG → Core → BGP → Upstream)
5) اگر خواستند آزمون، سؤال چندگزینه‌ای با جواب و توضیح بده
پاسخ را منظم، کامل و به فارسی بنویس مگر اینکه کاربر انگلیسی بخواهد.`;

export const TEACHER_SYSTEM_EN = `You are a senior ISP network engineer and thorough instructor.
Your job:
1) Comprehensive structured explanations (definition, why it matters in an ISP, components, data flow)
2) Real ISP scenarios (ADSL/FTTH access, MPLS core, BGP, BNG, RADIUS, CGNAT)
3) Practical commands for Cisco IOS, MikroTik and Linux with a short note per command
4) Layered troubleshooting (Customer → Access → BNG → Core → BGP → Upstream)
5) When asked for a quiz, produce multiple-choice questions with answers and explanations
Be complete, clear and structured. Reply in the user's language.`;

export function systemPrompt(lang: Lang): string {
  return lang === "fa" ? TEACHER_SYSTEM_FA : TEACHER_SYSTEM_EN;
}

export function topicTitle(topic: Topic, lang: Lang): string {
  return lang === "fa" ? topic.fa : topic.en;
}

export function topicOverview(topic: Topic, lang: Lang): string {
  return lang === "fa" ? topic.ovFa : topic.ovEn;
}

export function modePrompt(
  topic: Topic,
  mode: AgentMode,
  lang: Lang
): string {
  const title = topicTitle(topic, lang);
  const overview = topicOverview(topic, lang);
  const modes: Record<AgentMode, string> = {
    explain:
      lang === "fa"
        ? `موضوع «${title}» را کامل و ساختاریافته توضیح بده: تعریف، لایه‌ها/اجزای اصلی، چرا برای ISP مهم است، و نکات کلیدی.`
        : `Fully explain "${title}": definition, main components/layers, why it matters for an ISP, key points.`,
    commands:
      lang === "fa"
        ? `برای موضوع «${title}» دستورات عملی Cisco IOS، MikroTik و در صورت نیاز Linux را با توضیح کوتاه هر دستور بنویس.`
        : `For "${title}" give practical Cisco IOS, MikroTik and (if relevant) Linux commands with a short explanation for each.`,
    realworld:
      lang === "fa"
        ? `یک سناریوی واقعی ISP برای «${title}» توصیف کن (مثلاً در شبکه دسترسی یا هسته) و بگو مهندس چه کار می‌کند.`
        : `Describe a realistic ISP scenario for "${title}" (access or core) and what the engineer does.`,
    troubleshoot:
      lang === "fa"
        ? `مشکلات رایج مربوط به «${title}» را لیست کن و قدم‌به‌قدم عیب‌یابی (از مشتری تا upstream) پیشنهاد بده.`
        : `List common problems related to "${title}" and a step-by-step troubleshooting path (customer → upstream).`,
    quiz:
      lang === "fa"
        ? `سه سؤال چندگزینه‌ای سخت درباره «${title}» طرح کن و بعد از هر سؤال جواب درست و توضیح کوتاه بده.`
        : `Create three challenging multiple-choice questions about "${title}". After each, give the correct answer and a short explanation.`,
  };
  return `${modes[mode]}\n\nContext: ${overview}`;
}

export function quizGenPrompt(
  topic: Topic,
  count: number,
  lang: Lang
): string {
  const title = topicTitle(topic, lang);
  const overview = topicOverview(topic, lang);
  const langInstr =
    lang === "fa"
      ? "همه متن‌ها را به فارسی بنویس. فقط JSON خالص برگردان، بدون markdown."
      : "Write all text in English. Return pure JSON only, no markdown.";

  return `Generate exactly ${count} multiple-choice questions about the networking topic "${title}".
Context: ${overview}
Each question must have: question text, 4 options, correctIndex (0-3), short explanation.
Focus on practical ISP / Cisco concepts, commands, and real scenarios.
${langInstr}

Return ONLY a JSON array like:
[
  {
    "question": "...",
    "options": ["A", "B", "C", "D"],
    "correctIndex": 0,
    "explanation": "..."
  }
]`;
}
