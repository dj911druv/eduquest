import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl p-8 mt-20 rounded-xl border border-slate-800 bg-slate-900/60 text-slate-100">
      <h2 className="text-2xl font-semibold">Page not found</h2>
      <p className="mt-2 text-slate-300">
        The page you are looking for doesn't exist or may have been moved.
      </p>
      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500 transition-colors"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}