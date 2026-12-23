import { NextRequest, NextResponse } from "next/server";
import { chatCompletion } from "@/lib/ai/provider";
import { modePrompt, topicTitle, topicOverview } from "@/lib/ai/prompts";
import { findTopic } from "@/lib/curriculum/data";
import type { AgentMode, AiChatRequest, ChatMessage, Lang } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AiChatRequest;
    const lang: Lang = body.lang === "en" ? "en" : "fa";
    let messages: ChatMessage[] = body.messages ?? [];

    // If mode + topicId provided, build teacher prompt
    if (body.mode && body.topicId) {
      const topic = findTopic(body.topicId);
      if (topic) {
        const content = modePrompt(topic, body.mode as AgentMode, lang);
        messages = [{ role: "user", content }];
      }
    } else if (body.topicId && messages.length > 0) {
      const topic = findTopic(body.topicId);
      if (topic) {
        const ctx = `Current topic: ${topicTitle(topic, lang)}. Overview: ${topicOverview(topic, lang)}\n\n`;
        messages = messages.map((m, i) =>
          i === 0 && m.role === "user"
            ? { ...m, content: ctx + m.content }
            : m
        );
      }
    }

    if (!messages.length) {
      return NextResponse.json(
        { error: "messages required" },
        { status: 400 }
      );
    }

    const result = await chatCompletion({
      messages,
      lang,
      openrouterKey: body.openrouterKey,
      kiloModel: body.kiloModel,
    });

    return NextResponse.json({
      text: result.text,
      provider: result.provider,
    });
  } catch (e) {
    console.error("chat route error", e);
    return NextResponse.json(
      { error: "Internal error", text: String(e) },
      { status: 500 }
    );
  }
}
