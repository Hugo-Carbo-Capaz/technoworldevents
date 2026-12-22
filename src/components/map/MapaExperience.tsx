"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import type { Event } from "@/lib/types";
import { formatEventDate } from "@/lib/format";
import { cityToPath } from "@/lib/seo";

const SpainEventsMap = dynamic(
  () =>
    import("@/components/map/SpainEventsMap").then((m) => m.SpainEventsMap),
  {
    ssr: false,
    loading: () => (
      <div className="ticket-stub flex h-[min(70vh,640px)] w-full items-center justify-center border border-border-subtle bg-base">
        <p className="font-mono text-[10px] uppercase tracking-data text-muted">
          Cargando mapa…
        </p>
      </div>
    ),
  },
);

export function MapaExperience({
  byCity,
}: {
  byCity: Record<string, Event[]>;
}) {
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const cities = useMemo(
    () => Object.keys(byCity).sort((a, b) => a.localeCompare(b)),
    [byCity],
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <SpainEventsMap
        byCity={byCity}
        hoveredCity={hoveredCity}
        onCityHover={setHoveredCity}
      />

      <div className="space-y-6">
        {cities.map((city) => {
          const cityEvents = byCity[city];
          const active = hoveredCity === city;
          return (
            <section
              key={city}
              className={`ticket-stub border border-border-subtle p-4 transition-all duration-200 hover:border-accent/30 ${
                active ? "border-accent/40 bg-accent/[0.03]" : "bg-base/40"
              }`}
              onMouseEnter={() => setHoveredCity(city)}
              onMouseLeave={() => setHoveredCity(null)}
            >
              <h2
                className={`font-display text-2xl transition-colors ${
                  active ? "text-accent" : ""
                }`}
              >
                <Link
                  href={cityToPath(city)}
                  className="hover:text-accent"
                >
                  {city.toUpperCase()}
                </Link>
                <span className="ml-2 font-mono text-[10px] tracking-data text-dim">
                  {cityEvents.length}
                </span>
              </h2>
              <ul className="mt-3 space-y-2">
                {cityEvents.map((event) => (
                  <li key={event.id}>
                    <Link
                      href={`/eventos/${event.slug}`}
                      className="block py-1 font-mono text-[10px] uppercase tracking-data text-muted transition-colors hover:translate-x-0.5 hover:text-accent-secondary"
                    >
                      {formatEventDate(event.date_start)} — {event.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
