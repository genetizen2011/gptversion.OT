import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-2xl border border-white/8 bg-panel p-8 text-center shadow-panel">
        <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Not found</p>
        <h1 className="mt-3 text-3xl font-semibold text-foreground">This route is not in the platform map.</h1>
        <p className="mt-4 text-sm leading-7 text-secondary">
          Head back to the analysis workspace or jump into the learning modules.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
          >
            Analyze
          </Link>
          <Link
            href="/learn"
            className="border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
          >
            Learn
          </Link>
        </div>
      </div>
    </div>
  );
}
