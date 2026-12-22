import type { Metadata } from "next";
import { PublishForm } from "@/components/publish/PublishForm";
import { PageBackdrop } from "@/components/ui/PageBackdrop";
import { absoluteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Publicar evento",
  description: "Demo del formulario para promotoras (no envía datos).",
  alternates: { canonical: absoluteUrl("/publicar") },
};

export default function PublicarPage() {
  return (
    <main className="min-h-screen bg-base pb-24 pt-20">
      <PageBackdrop className="px-5 md:px-10">
        <div className="mx-auto max-w-3xl">
          <header className="mb-10">
            <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
              Promotoras
            </p>
            <h1 className="mt-2 font-display text-4xl tracking-tight max-[380px]:text-[2.15rem] md:text-6xl">
              PUBLICAR
            </h1>
            <p className="mt-3 max-w-xl font-body text-sm text-muted">
              Demo del formulario para promotoras: se valida con las mismas
              reglas que el servidor real, pero esta versión no envía ni guarda
              ningún dato.
            </p>
          </header>
          <div className="ticket-stub border border-border-subtle bg-base/50 p-5 md:p-8">
            <PublishForm />
          </div>
        </div>
      </PageBackdrop>
    </main>
  );
}
