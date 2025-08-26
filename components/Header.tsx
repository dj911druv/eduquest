"use client";

import Link from "next/link";
import { User } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-700/70 backdrop-blur supports-[backdrop-filter]:bg-slate-900/60">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-semibold bg-gradient-to-r from-indigo-400 to-violet-400 text-transparent bg-clip-text">
            EduQuest
          </span>
        </Link>

        <button
          type="button"
          title="User Menu"
          className="flex items-center gap-2 rounded-full px-3 py-1.5 hover:bg-slate-800/70 transition-colors"
        >
          <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 border border-slate-700">
            <User className="h-5 w-5 text-slate-300" />
          </div>
          <span className="text-sm font-medium text-slate-200">Hent Lucero</span>
        </button>
      </div>
    </header>
  );
}