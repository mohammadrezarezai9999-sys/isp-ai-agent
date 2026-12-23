import { NextRequest, NextResponse } from "next/server";
import { chatCompletion } from "@/lib/ai/provider";
import { quizGenPrompt } from "@/lib/ai/prompts";
import { findTopic } from "@/lib/curriculum/data";
import type { AiQuizRequest, Lang, QuizQuestion } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AiQuizRequest;
    const lang: Lang = body.lang === "en" ? "en" : "fa";
    const count = Math.min(Math.max(body.count ?? 5, 1), 10);
    const topic = findTopic(body.topicId);

    if (!topic) {
      return NextResponse.json(
        { questions: null, provider: null, error: "topic not found" },
        { status: 404 }
      );
    }

    const prompt = quizGenPrompt(topic, count, lang);
    const result = await chatCompletion({
      messages: [{ role: "user", content: prompt }],
      lang,
      temperature: 0.4,
      openrouterKey: body.openrouterKey,
      kiloModel: body.kiloModel,
    });

    try {
      const match = result.text.match(/\[[\s\S]*\]/);
      if (!match) throw new Error("no array");
      const arr = JSON.parse(match[0]) as Array<{
        question?: string;
        options?: string[];
        correctIndex?: number;
        explanation?: string;
      }>;
      const questions: QuizQuestion[] = arr
        .filter((q) => q.question && Array.isArray(q.options) && q.options.length >= 2)
        .map((q, i) => ({
          id: `${topic.id}-ai-${Date.now()}-${i}`,
          question: q.question!,
          options: q.options!.slice(0, 4),
          correctIndex: Math.min(Math.max(0, Number(q.correctIndex) || 0), 3),
          explanation: q.explanation || "",
        }));

      return NextResponse.json({
        questions: questions.length ? questions : null,
        provider: result.provider,
      });
    } catch {
      return NextResponse.json({
        questions: null,
        provider: result.provider,
        error: "parse_failed",
        raw: result.text.slice(0, 500),
      });
    }
  } catch (e) {
    console.error("quiz route error", e);
    return NextResponse.json(
      { questions: null, provider: null, error: String(e) },
      { status: 500 }
    );
  }
}
