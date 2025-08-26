"use client";

import { useEffect, useMemo, useState, type ComponentType, type SVGProps } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Atom, Calculator, Landmark } from "lucide-react";
import { getLogger } from "@/lib/logger";

type IconType = ComponentType<SVGProps<SVGSVGElement>>;

const subjects: { id: string; name: string; icon: IconType }[] = [
  { id: "physics", name: "Physics", icon: Atom },
  { id: "history", name: "History", icon: Landmark },
  { id: "mathematics", name: "Mathematics", icon: Calculator },
  { id: "literature", name: "Literature", icon: BookOpen },
];

const topicsBySubject: Record<string, string[]> = {
  physics: ["Thermodynamics", "Kinematics", "Optics", "Electricity"],
  history: ["World War II", "Ancient Rome", "Cold War", "Renaissance"],
  mathematics: ["Algebra", "Calculus I", "Probability", "Geometry"],
  literature: ["Poetry", "Shakespeare", "Novels", "Literary Devices"],
};

const difficulties = [
  { key: "easy", label: "Easy", color: "emerald" },
  { key: "medium", label: "Medium", color: "blue" },
  { key: "hard", label: "Hard", color: "rose" },
] as const;

export default function QuizSetupPage() {
  const router = useRouter();
  const log = getLogger("setup");
  const [subject, setSubject] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<string | null>(null);

  const topics = useMemo(() => {
    if (!subject) return [];
    return topicsBySubject[subject] ?? [];
  }, [subject]);

  useEffect(() => {
    log.debug("state", { subject, topic, difficulty, topics });
  }, [subject, topic, difficulty, topics]);

  const canStart = !!subject && !!topic && !!difficulty;

  function handleStart() {
    log.debug("start.attempt", { canStart, subject, topic, difficulty });
    if (!canStart) {
      log.warn("start.blocked", { canStart, subject, topic, difficulty });
      return;
    }
    const quizId = Math.random().toString(36).slice(2, 10);
    const query = new URLSearchParams({
      course: subject!,
      topic: topic!,
      difficulty: difficulty!,
    }).toString();
    log.info("start.navigate", { quizId, subject, topic, difficulty });
    router.push(`/quiz/live/${quizId}?${query}`);
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Configure Your Quiz
        </h1>
        <p className="text-slate-400">
          Choose a course, select a topic, and pick your difficulty.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Step 1: Choose Your Course
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {subjects.map((s) => {
            const Icon = s.icon;
            const active = subject === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  const first = topicsBySubject[s.id]?.[0] ?? null;
                  setSubject(s.id);
                  setTopic(first);
                  log.debug("subject.select", { id: s.id, first });
                }}
                className={[
                  "group rounded-xl border px-3 py-4 text-left transition-all",
                  active
                    ? "border-indigo-500 bg-indigo-500/10 shadow-[0_0_0_2px_rgba(99,102,241,0.25)]"
                    : "border-slate-800 hover:border-slate-700 hover:bg-slate-800/60",
                ].join(" ")}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={[
                      "grid h-10 w-10 place-items-center rounded-lg border",
                      active
                        ? "border-indigo-500 bg-indigo-500/15 text-indigo-300"
                        : "border-slate-700 bg-slate-800 text-slate-300",
                    ].join(" ")}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">{s.name}</div>
                    <div className="text-xs text-slate-400">Tap to select</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className={subject ? "space-y-4" : "hidden"}>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Step 2: Select a Topic
        </h2>
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
          <label htmlFor="topic" className="block text-sm text-slate-300 mb-2">
            Topic
          </label>
          <select
            id="topic"
            value={topic ?? ""}
            onChange={(e) => {
              const value = e.target.value || null;
              setTopic(value);
              log.debug("topic.select", { value });
            }}
            className="w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-slate-100 outline-none ring-0 focus:border-indigo-500"
          >
            <option value="">{subject ? "Choose a topic..." : "Select a course first"}</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className={subject ? "space-y-4" : "hidden"}>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Step 3: Select Difficulty
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {difficulties.map((d) => {
            const active = difficulty === d.key;
            const color =
              d.key === "easy"
                ? "emerald"
                : d.key === "medium"
                ? "blue"
                : "rose";
            const activeClasses = `bg-${color}-600 border-${color}-500 text-white`;
            const idleClasses =
              "bg-slate-900/50 border-slate-800 text-slate-200 hover:bg-slate-800/60";
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => {
                  setDifficulty(d.key);
                  log.debug("difficulty.select", { key: d.key });
                }}
                className={[
                  "rounded-xl border px-4 py-6 text-center font-semibold transition-colors",
                  active ? activeClasses : idleClasses,
                ].join(" ")}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="pt-4 flex justify-end">
        <button
          type="button"
          onClick={handleStart}
          disabled={!canStart}
          className={[
            "inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold transition-transform",
            canStart
              ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:scale-105"
              : "bg-slate-800 text-slate-500 cursor-not-allowed",
          ].join(" ")}
        >
          Begin Quiz
        </button>
      </div>
    </div>
  );
}