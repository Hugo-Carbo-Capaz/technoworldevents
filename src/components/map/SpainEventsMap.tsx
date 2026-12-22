"use client";

import { useEffect, useMemo } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import Link from "next/link";
import type { Event } from "@/lib/types";
import { resolveCityLatLng, SPAIN_MAP_BOUNDS } from "@/lib/cities";
import { formatEventDate } from "@/lib/format";
import "leaflet/dist/leaflet.css";

const CIRCUIT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

function makeMarkerIcon(count: number, active: boolean) {
  const size = Math.min(14 + count * 3, 30);
  const glow = active ? "0 0 18px 6px rgba(255,45,85,0.55)" : `0 0 ${6 + count * 2}px ${2 + count}px rgba(255,45,85,0.35)`;
  return L.divIcon({
    className: `techcity-marker-wrap${active ? " techcity-marker-wrap--active" : ""}`,
    html: `<span class="techcity-marker-core" style="
      display:block;width:${size}px;height:${size}px;border-radius:50%;
      background:#FF2D55;border:2px solid #F2F0EC;
      box-shadow:${glow};
    "></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function FitSpain() {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(SPAIN_MAP_BOUNDS, { padding: [24, 24] });
  }, [map]);
  return null;
}

function buildCircuitPairs(byCity: Record<string, Event[]>): Array<[string, string]> {
  const cities = Object.keys(byCity).filter((c) => Boolean(resolveCityLatLng(c)));
  const pairs: Array<[string, string]> = [];

  for (let i = 0; i < cities.length; i += 1) {
    for (let j = i + 1; j < cities.length; j += 1) {
      const a = cities[i];
      const b = cities[j];
      const eventsA = byCity[a];
      const eventsB = byCity[b];
      let linked = false;

      for (const ea of eventsA) {
        const startA = new Date(ea.date_start).getTime();
        for (const eb of eventsB) {
          const diff = Math.abs(startA - new Date(eb.date_start).getTime());
          if (diff <= CIRCUIT_WINDOW_MS) {
            linked = true;
            break;
          }
        }
        if (linked) break;
      }

      if (linked) pairs.push([a, b]);
    }
  }

  return pairs;
}

export function SpainEventsMap({
  byCity,
  hoveredCity,
  onCityHover,
}: {
  byCity: Record<string, Event[]>;
  hoveredCity?: string | null;
  onCityHover?: (city: string | null) => void;
}) {
  const cities = Object.entries(byCity).filter(([city]) =>
    Boolean(resolveCityLatLng(city)),
  );

  const circuitPairs = useMemo(() => buildCircuitPairs(byCity), [byCity]);

  return (
    <div className="ticket-stub techcity-map-shell relative h-[min(70vh,640px)] w-full overflow-hidden border border-border-subtle bg-base">
      <MapContainer
        center={[40.4, -3.7]}
        zoom={6}
        className="techcity-map h-full w-full bg-base"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitSpain />

        {circuitPairs.map(([cityA, cityB]) => {
          const a = resolveCityLatLng(cityA)!;
          const b = resolveCityLatLng(cityB)!;
          const active =
            hoveredCity === cityA ||
            hoveredCity === cityB ||
            !hoveredCity;
          return (
            <Polyline
              key={`${cityA}-${cityB}`}
              positions={[
                [a.lat, a.lng],
                [b.lat, b.lng],
              ]}
              pathOptions={{
                className: active
                  ? "techcity-circuit-line"
                  : "techcity-circuit-line techcity-circuit-line--dim",
                color: "#FF2D55",
                weight: 1,
                opacity: active ? 0.65 : 0.2,
                dashArray: "4 10",
              }}
            />
          );
        })}

        {cities.map(([city, events]) => {
          const coords = resolveCityLatLng(city)!;
          const active = hoveredCity === city;
          return (
            <Marker
              key={city}
              position={[coords.lat, coords.lng]}
              icon={makeMarkerIcon(events.length, active)}
              // Accessible name for the marker (Leaflet renders it as a button).
              title={`${city}: ${events.length} ${events.length === 1 ? "evento" : "eventos"}`}
              alt={`${city}: ${events.length} ${events.length === 1 ? "evento" : "eventos"}`}
              eventHandlers={{
                mouseover: () => onCityHover?.(city),
                mouseout: () => onCityHover?.(null),
              }}
            >
              <Popup className="techcity-popup">
                <div className="techcity-popup-inner min-w-[200px]">
                  <p className="mb-2 font-display text-lg tracking-tight text-primary">
                    {city.toUpperCase()}
                  </p>
                  <ul className="space-y-1.5">
                    {events.map((event) => (
                      <li key={event.id}>
                        <Link
                          href={`/eventos/${event.slug}`}
                          className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted hover:text-accent-secondary"
                        >
                          {formatEventDate(event.date_start)} — {event.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
