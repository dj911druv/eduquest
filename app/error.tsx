"use client";

import * as React from "react";
import Link from "next/link";
import { getLogger, setDebugEnabled } from "@/lib/logger";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const log = getLogger("error");

  React.useEffect(() => {
    // Enable debugging automatically on error in dev
    setDebugEnabled(process.env.NODE_ENV !== "production");
    log.error("app.error", {
      message: error?.message,
      stack: error?.stack,
      digest: (error as any)?.digest,
    });
  }, [error, log]);

  return (
    <html lang="en">
      <body>
        <div className="mx-auto max-w-2xl p-6 mt-16 rounded-xl border border-rose-700/40 bg-rose-950/20 text-rose-100">
          <h2 className="text-xl font-semibold">Something went wrong</h2>
          <p className="mt-2 text-rose-200 break-words">
            {error?.message ?? "An unexpected error occurred."}
          </p>
          {error?.stack && (
            <pre className="mt-4 max-h-80 overflow-auto rounded bg-black/30 p-3 text-xs leading-relaxed text-rose-200">
              {error.stack}
            </pre>
          )}
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500 transition-colors"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 font-medium text-slate-100 hover:bg-slate-700 transition-colors"
            >
              Go Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}