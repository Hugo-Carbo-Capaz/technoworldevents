"use client";

import Link from "next/link";
import { useMemo } from "react";
import { EventListCard } from "@/components/event/EventListCard";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFavorites } from "@/hooks/useFavorites";
import type { Event } from "@/lib/types";

export function GuardadosList({ events }: { events: Event[] }) {
  const { favoriteIds, mounted } = useFavorites();

  const savedEvents = useMemo(() => {
    if (!mounted) return [];
    const idSet = new Set(favoriteIds);
    return events
      .filter((event) => idSet.has(event.id))
      .sort(
        (a, b) =>
          new Date(a.date_start).getTime() - new Date(b.date_start).getTime(),
      );
  }, [events, favoriteIds, mounted]);

  if (!mounted) {
    return (
      <EmptyState title="CARGANDO…">
        Leyendo tus eventos guardados del navegador.
      </EmptyState>
    );
  }

  if (!savedEvents.length) {
    return (
      <div className="space-y-6">
        <EmptyState title="AÚN NO GUARDASTE NADA">
          Marca eventos con ★ Me interesa en el slideshow, listado o ficha. Tu
          selección vive en este dispositivo — nadie más la ve.
        </EmptyState>
        <div className="text-center">
          <ButtonLink href="/" variant="outline" className="text-xs">
            Explorar eventos
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="font-mono text-[10px] uppercase tracking-data text-muted">
        {savedEvents.length}{" "}
        {savedEvents.length === 1 ? "evento guardado" : "eventos guardados"} ·
        solo en este navegador
      </p>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {savedEvents.map((event, index) => (
          <EventListCard key={event.id} event={event} index={index} />
        ))}
      </ul>
      <p className="font-mono text-[10px] uppercase tracking-data text-dim">
        ¿Buscas más?{" "}
        <Link href="/listado" className="text-accent-secondary hover:underline">
          Ver listado completo
        </Link>
      </p>
    </div>
  );
}
