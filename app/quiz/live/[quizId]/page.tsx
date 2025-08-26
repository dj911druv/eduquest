"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Clock, CheckCircle2, XCircle, ChevronRight } from "lucide-react";
import { getLogger } from "@/lib/logger";
import { LiveSearchSchema } from "@/lib/validation";
import Link from "next/link";

type Question = {
  id: number;
  text: string;
  options: string[];
  answer: number;
};

const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "What is the SI unit of temperature?",
    options: ["Kelvin", "Celsius", "Fahrenheit", "Joule"],
    answer: 0,
  },
  {
    id: 2,
    text: "Who wrote 'Romeo and Juliet'?",
    options: ["Charles Dickens", "William Shakespeare", "Mark Twain", "Jane Austen"],
    answer: 1,
  },
  {
    id: 3,
    text: "What is 7 × 8?",
    options: ["54", "56", "58", "64"],
    answer: 1,
  },
  {
    id: 4,
    text: "Which gas do plants primarily absorb?",
    options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"],
    answer: 1,
  },
  {
    id: 5,
    text: "Capital of France?",
    options: ["Rome", "Berlin", "Paris", "Madrid"],
    answer: 2,
  },
];

export default function LiveQuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const search = useSearchParams();

  const log = getLogger("live");

  // Parse and validate search params with Zod (logs both success and failure)
  const rawParams = Object.fromEntries(search.entries());
  const parsed = LiveSearchSchema.safeParse(rawParams);
  if (parsed.success) {
    log.debug("search_params.valid", parsed.data);
  } else {
    log.warn("search_params.invalid", parsed.error.flatten());
  }
  const course = (parsed.success ? parsed.data.course : search.get("course")) ?? null;
  const topic = (parsed.success ? parsed.data.topic : search.get("topic")) ?? null;
  const difficulty = (parsed.success ? parsed.data.difficulty : (search.get("difficulty") as any)) ?? null;

  const total = QUESTIONS.length;
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [score, setScore] = useState(0);

  // Stable interval id to avoid leaks and shadowing
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const q = QUESTIONS[index];

  useEffect(() => {
    setTimeLeft(30);
    setSelected(null);
    setRevealed(false);
    console.debug("[LiveQuiz] reset question", { index });
  }, [index]);

  useEffect(() => {
    // Start timer only when not revealed and nothing is selected
    if (revealed || selected !== null) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        console.debug("[LiveQuiz] timer cleared due to revealed/selected", { index, revealed, selected });
      }
      return;
    }

    if (timerRef.current) clearInterval(timerRef.current);
    console.debug("[LiveQuiz] timer start", { index });

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
            console.debug("[LiveQuiz] time up", { index });
          }
          setRevealed(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        console.debug("[LiveQuiz] timer cleanup", { index });
      }
    };
  }, [index, revealed, selected]);

  // Ensure timer is cleared on unmount as an additional safety net
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        console.debug("[LiveQuiz] timer cleared on unmount", { index });
      }
    };
  }, []);

  function handleSelect(i: number) {
    if (selected !== null || revealed) return;

    // Guard: index bounds on option
    if (i < 0 || i >= q.options.length) {
      log.error("selection.out_of_bounds", { i, options: q.options.length, index });
      return;
    }

    setSelected(i);
    const isCorrect = i === q.answer;

    // Stop countdown on selection to avoid race with reveal logic
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
      console.debug("[LiveQuiz] timer stopped on selection", { index, chosen: i });
    }

    if (isCorrect) {
      setScore((s) => s + 1);
    } else {
      // Reveal correct answer when user selects a wrong one
      setRevealed(true);
    }

    // Structured log for analytics
    log.debug("selection", { index, chosen: i, isCorrect, timeLeft });

    console.debug("[LiveQuiz] selection", { index, chosen: i, isCorrect });
  }

  function handleNext() {
    if (index < total - 1) {
      console.debug("[LiveQuiz] next_question", { from: index, to: index + 1 });
      setIndex((i) => i + 1);
    } else {
      // finishing — make sure we aren't leaving timers running
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
        console.debug("[LiveQuiz] timer cleared on finish", { index });
      }
      console.debug("[LiveQuiz] quiz_finished", { score, total });
      setRevealed(true);
    }
  }

  // Clamp progress to [0,100] for safety
  const safeTotal = Math.max(1, total);
  const progressCount = index + (selected !== null || revealed ? 1 : 0);
  const progress = Math.min(100, Math.max(0, Math.round((progressCount / safeTotal) * 100)));

  const isFinished = index === total - 1 && (selected !== null || revealed);

  if (!q) {
    log.error("question.undefined", { index, total });
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-rose-700/40 bg-rose-950/20 p-6 text-rose-100">
        <h2 className="text-lg font-semibold">Question not found</h2>
        <p className="mt-2 text-rose-200">We couldn’t load the current question. You can restart the quiz setup.</p>
        <div className="mt-4">
          <Link
            href="/quiz/setup"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500 transition-colors"
          >
            Go to Setup
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="text-sm text-slate-400 mb-1">
            Question {index + 1} of {total}
          </div>
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <div className="ml-4 inline-flex items-center gap-2 text-slate-300">
          <Clock className="h-5 w-5" />
          <span className={timeLeft <= 5 ? "text-rose-400 font-semibold" : ""}>
            {timeLeft}s
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          {course && (
            <span className="text-xs text-slate-400">
              Course: <span className="text-slate-300">{course}</span>
            </span>
          )}
          {topic && (
            <span className="text-xs text-slate-400">
              Topic: <span className="text-slate-300">{topic}</span>
            </span>
          )}
          {difficulty && (
            <span className="text-xs text-slate-400">
              Difficulty:{" "}
              <span className="text-slate-300 capitalize">{difficulty}</span>
            </span>
          )}
          <span className="ml-auto text-xs text-slate-500">Quiz ID: {quizId}</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-semibold leading-snug text-slate-100">
          {q.text}
        </h1>

        <div className="mt-6 grid gap-3">
          {q.options.map((opt, i) => {
            const isSel = selected === i;
            const isCorrect = i === q.answer;
            const showCorrect = revealed && isCorrect;
            const wrongSel = isSel && selected !== null && !isCorrect;

            const base =
              "w-full text-left rounded-lg border px-4 py-3 transition-colors";
            const idle =
              "border-slate-800 bg-slate-900/60 hover:bg-slate-800/70 text-slate-200";
            const correctCls =
              "border-emerald-500 bg-emerald-500/10 text-emerald-200";
            const wrongCls = "border-rose-500 bg-rose-500/10 text-rose-200";

            const stateClass = isSel
              ? isCorrect
                ? correctCls
                : wrongCls
              : showCorrect
              ? correctCls
              : idle;

            return (
              <button
                key={i}
                type="button"
                disabled={selected !== null || revealed}
                onClick={() => handleSelect(i)}
                className={[
                  base,
                  stateClass,
                  selected !== null || revealed ? "cursor-default" : "cursor-pointer",
                ].join(" ")}
              >
                <div className="flex items-center justify-between">
                  <span>{opt}</span>
                  {isSel && isCorrect && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                  )}
                  {wrongSel && <XCircle className="h-5 w-5 text-rose-300" />}
                </div>
              </button>
            );
          })}
        </div>

        {(selected !== null || revealed) && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500 transition-colors"
            >
              {isFinished ? "Finish" : "Next Question"}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {isFinished && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="text-xl font-semibold text-slate-100">Quiz Complete</h2>
          <p className="mt-2 text-slate-300">
            Score: {score} / {total}
          </p>
        </div>
      )}
    </div>
  );
}