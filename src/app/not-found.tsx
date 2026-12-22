import Link from "next/link";
import { PageBackdrop } from "@/components/ui/PageBackdrop";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center bg-base pb-24 pt-20">
      <PageBackdrop className="w-full px-5 md:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
            Error 404
          </p>
          <h1 className="mt-3 font-display text-6xl tracking-tight md:text-8xl">
            SET TERMINADO
          </h1>
          <p className="mx-auto mt-4 max-w-md font-body text-sm text-muted">
            Esta página no existe o el evento ya no está en cartel. Puede que
            el enlace esté roto o el evento se haya cancelado.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/" variant="primary">
              Volver al inicio
            </ButtonLink>
            <ButtonLink href="/listado" variant="outline">
              Ver listado de eventos
            </ButtonLink>
          </div>
          <p className="mt-8 font-mono text-[10px] uppercase tracking-data text-dim">
            <Link href="/mapa" className="hover:text-accent-secondary">
              Mapa
            </Link>
            {" · "}
            <Link href="/faq" className="hover:text-accent-secondary">
              FAQ
            </Link>
          </p>
        </div>
      </PageBackdrop>
    </main>
  );
}
