"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function HomePage() {
  const recent = [
    { course: "Physics", topic: "Thermodynamics", score: "8/10" },
    { course: "History", topic: "World War II", score: "7/10" },
    { course: "Mathematics", topic: "Calculus I", score: "9/10" },
  ];

  return (
    <div className="min-h-[70vh] w-full grid place-items-center">
      <div className="w-full max-w-3xl text-center space-y-8">
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-100">
            Welcome to{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 text-transparent bg-clip-text">
              EduQuest
            </span>
          </h1>
          <p className="text-slate-400 text-lg">
            Your Personalized AI Learning Companion.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <Link
            href="/quiz/setup"
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3 text-lg font-semibold text-white shadow-lg shadow-indigo-500/20 hover:scale-105 transition-transform"
          >
            Start a New Quiz
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>

          <Button
            variant="secondary"
            onClick={() =>
              toast.success("UI kit wired", {
                description: "shadcn/ui + tokens + toasts ready",
              })
            }
          >
            Try UI Toast
          </Button>
        </div>

        <div className="mt-10 text-left">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            Recent Activity
          </h2>
          <div className="mt-3 divide-y divide-slate-800 rounded-lg border border-slate-800 bg-slate-900/50">
            {recent.map((item, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-800/60 transition-colors"
              >
                <div className="space-y-0.5">
                  <p className="text-slate-200 font-medium">
                    {item.course} - {item.topic}
                  </p>
                  <p className="text-slate-400 text-sm">Completed recently</p>
                </div>
                <div className="text-slate-300 font-semibold">{item.score}</div>
              </div>
            ))}
            {recent.length === 0 && (
              <div className="px-4 py-6 text-slate-400">No recent activity yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}