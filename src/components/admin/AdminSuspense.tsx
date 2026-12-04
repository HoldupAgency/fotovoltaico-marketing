import { type ReactNode, Suspense } from "react";

// Each admin page streams its session-bound content behind its own boundary, so navigating between
// admin pages shows this placeholder instantly instead of blocking on the shared layout.
export default function AdminSuspense({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p className="font-s-mono text-s-muted flex min-h-svh items-center justify-center gap-3 text-[11px] tracking-[0.16em] uppercase"><i className="s-pill-dot" aria-hidden />Caricamento…</p>}>{children}</Suspense>;
}
