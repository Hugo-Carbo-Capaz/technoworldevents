"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

/**
 * Route error boundary (e.g. the events database is unreachable). Shows a
 * friendly message and a retry instead of fictional demo data or a stack trace.
 */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[route error]", error.digest ?? error.name);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center bg-base px-5 pb-24 pt-20 md:px-10">
      <div className="mx-auto max-w-2xl text-center" role="alert">
        <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
          Fallo técnico
        </p>
        <h1 className="mt-3 font-display text-5xl tracking-tight md:text-7xl">SE HA IDO LA LUZ</h1>
        <p className="mx-auto mt-4 max-w-md font-body text-sm text-muted">
          No hemos podido cargar la agenda ahora mismo. Suele arreglarse en unos
          segundos: vuelve a intentarlo.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={reset}>Reintentar</Button>
          <Link
            href="/faq"
            className="font-mono text-[10px] uppercase tracking-data text-dim hover:text-accent-secondary"
          >
            Preguntas frecuentes
          </Link>
        </div>
      </div>
    </main>
  );
}
