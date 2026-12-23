"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useProgress } from "@/lib/store/progress";
import { t } from "@/lib/i18n/dictionaries";
import { findTopic } from "@/lib/curriculum/data";
import type { QuizQuestion } from "@/lib/types";

export default function QuizPage() {
  const params = useParams();
  const topicId = params.topicId as string;
  const router = useRouter();
  const { state, aiCfg, setQuizScore } = useProgress();
  const lang = state.lang;
  const topic = findTopic(topicId);

  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  async function loadQuiz() {
    if (!topic) return;
    setLoading(true);
    setError(null);
    setQuestions(null);
    setIndex(0);
    setAnswers([]);
    setFinished(false);
    try {
      const res = await fetch("/api/ai/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId,
          count: 5,
          lang,
          openrouterKey: aiCfg.openrouterKey || undefined,
          kiloModel: aiCfg.kiloModel,
        }),
      });
      const data = await res.json();
      if (!data.questions?.length) {
        setError(
          lang === "fa"
            ? "تولید سؤال ناموفق بود. دوباره تلاش کنید."
            : "Quiz generation failed. Try again."
        );
      } else {
        setQuestions(data.questions);
        setAnswers(new Array(data.questions.length).fill(undefined));
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuiz();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId, lang]);

  if (!topic) {
    return <div className="p-8 text-center">Topic not found</div>;
  }

  const title = lang === "fa" ? topic.fa : topic.en;

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="text-4xl mb-3">⏳</div>
        <p className="font-bold">{t(lang, "loading")}</p>
        <p className="text-sm text-[var(--ink-muted)] mt-2">{title}</p>
      </div>
    );
  }

  if (error || !questions) {
    return (
      <div className="text-center py-12 text-red-500">
        {error}
        <br />
        <button
          onClick={loadQuiz}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          {t(lang, "tryAgain")}
        </button>
      </div>
    );
  }

  if (finished) {
    let correct = 0;
    answers.forEach((a, i) => {
      if (a === questions[i].correctIndex) correct++;
    });
    const pct = Math.round((correct / questions.length) * 100);
    return (
      <div className="text-center py-10">
        <div className="text-6xl mb-3">
          {pct >= 80 ? "🏆" : pct >= 50 ? "👍" : "📚"}
        </div>
        <h2 className="text-2xl font-bold mb-2">
          {t(lang, "score")}: {correct}/{questions.length} ({pct}%)
        </h2>
        <p className="text-[var(--ink-muted)] mb-6">{title}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={loadQuiz}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold"
          >
            {t(lang, "generateQuiz")}
          </button>
          <button
            onClick={() => router.push(`/level/${topic.levelId}`)}
            className="px-4 py-2 bg-[var(--line)] rounded-lg"
          >
            {t(lang, "back")}
          </button>
        </div>
      </div>
    );
  }

  const q = questions[index];
  const answered = answers[index] !== undefined;

  return (
    <section>
      <button
        onClick={() => router.push(`/level/${topic.levelId}`)}
        className="mb-4 text-sm text-blue-600 hover:underline"
      >
        {t(lang, "back")}
      </button>
      <div className="mb-4">
        <div className="text-sm text-[var(--ink-muted)]">
          {title} · {index + 1} {t(lang, "quizOf")} {questions.length}
        </div>
        <div className="w-full bg-[var(--line)] rounded-full h-1.5 mt-2">
          <div
            className="bg-blue-500 h-1.5 rounded-full"
            style={{
              width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%`,
            }}
          />
        </div>
      </div>
      <div className="card-notebook p-5">
        <h3 className="font-bold text-lg mb-4">{q.question}</h3>
        <div className="space-y-2">
          {q.options.map((opt, i) => {
            let cls =
              "quiz-option w-full text-start px-4 py-3 rounded-lg border border-[var(--card-border)] hover:border-blue-400 transition";
            if (answered) {
              if (i === q.correctIndex) cls += " correct";
              else if (i === answers[index] && i !== q.correctIndex) cls += " wrong";
            }
            return (
              <button
                key={i}
                disabled={answered}
                onClick={() => {
                  const next = [...answers];
                  next[index] = i;
                  setAnswers(next);
                }}
                className={cls}
              >
                {String.fromCharCode(65 + i)}. {opt}
              </button>
            );
          })}
        </div>
        {answered && (
          <>
            <div
              className={`mt-4 p-3 rounded-lg bg-[var(--paper)] text-sm border-s-4 ${
                answers[index] === q.correctIndex
                  ? "border-emerald-500"
                  : "border-red-500"
              }`}
            >
              <div className="font-bold mb-1">
                {answers[index] === q.correctIndex
                  ? "✅ " + t(lang, "correct")
                  : "❌ " + t(lang, "wrong")}
              </div>
              <div>{q.explanation}</div>
            </div>
            <div className="mt-4 flex gap-2">
              {index < questions.length - 1 ? (
                <button
                  onClick={() => setIndex(index + 1)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold"
                >
                  {t(lang, "nextQ")}
                </button>
              ) : (
                <button
                  onClick={() => {
                    let correct = 0;
                    answers.forEach((a, i) => {
                      if (a === questions[i].correctIndex) correct++;
                    });
                    const pct = Math.round((correct / questions.length) * 100);
                    setQuizScore(topicId, {
                      correct,
                      total: questions.length,
                      pct,
                      at: Date.now(),
                    });
                    setFinished(true);
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg font-bold"
                >
                  {t(lang, "finishQuiz")}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
