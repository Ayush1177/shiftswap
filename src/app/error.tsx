"use client";

import Link from "next/link";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <html>
      <body className="min-h-screen bg-neutral-950 text-white">
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl">
            <div className="text-sm text-white/50">Something went wrong</div>
            <h1 className="mt-2 text-2xl font-semibold">We hit a snag</h1>
            <p className="mt-3 text-sm text-white/70">
              An unexpected error occurred. You can try again or head back to the dashboard.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/15"
              >
                Try again
              </button>
              <Link
                href="/app"
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
              >
                Go to dashboard
              </Link>
              <Link
                href="/"
                className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
              >
                Home
              </Link>
            </div>

            <div className="mt-6 rounded-xl border border-white/5 bg-black/30 p-3 text-xs text-white/50">
              {error.message || "Unknown error"}
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
