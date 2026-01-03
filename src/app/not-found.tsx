import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-6">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl">
        <div className="text-sm text-white/50">404 · Not found</div>
        <h1 className="mt-2 text-3xl font-semibold text-white">This page is off the schedule</h1>
        <p className="mt-3 text-sm text-white/70">
          We couldn’t find the page you’re looking for. It might have been moved or removed.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/app"
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            Go to dashboard
          </Link>
          <Link
            href="/"
            className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
