import type { Metadata } from "next";
import { GuardadosList } from "@/components/event/GuardadosList";
import { PageBackdrop } from "@/components/ui/PageBackdrop";
import { getPublishedEvents } from "@/lib/events/queries";
import { canonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";
// Rendered per request: demo event dates are relative to today.
export const fetchCache = "force-no-store";

export const metadata: Metadata = {
  title: {
    absolute: "Mis eventos guardados | Tecno World Events",
  },
  description:
    "Tus eventos de techno y makina guardados localmente en el navegador.",
  alternates: {
    canonical: canonicalUrl("/guardados"),
  },
  robots: { index: false, follow: true },
};

export default async function GuardadosPage() {
  const events = await getPublishedEvents();

  return (
    <main className="min-h-screen bg-base pb-24 pt-20">
      <PageBackdrop className="px-5 md:px-10">
        <header className="mb-10 max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
            Tu selección
          </p>
          <h1 className="mt-2 font-display text-4xl tracking-tight max-[380px]:text-[2.15rem] md:text-6xl">
            GUARDADOS
          </h1>
          <p className="mt-3 font-body text-sm text-muted">
            Eventos que marcaste con ★ Me interesa. Se guardan en tu navegador,
            no en una cuenta.
          </p>
        </header>

        <GuardadosList events={events} />
      </PageBackdrop>
    </main>
  );
}
