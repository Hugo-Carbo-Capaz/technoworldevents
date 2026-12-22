"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { Event } from "@/lib/types";
import {
  cityInitials,
  formatDoorsTime,
  formatEventDate,
  formatPrice,
} from "@/lib/format";
import { EventBackground } from "@/components/event/EventBackground";
import { ExpandableLineup } from "@/components/event/ExpandableLineup";
import { FavoriteButton } from "@/components/event/FavoriteButton";
import { Button, ButtonLink } from "@/components/ui/Button";
import { SlideTitle } from "@/components/event/SlideTitle";

const KICK_EASE = [0.18, 0, 0.82, 1] as const;

const staggerContainer = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.035,
      delayChildren: 0.02,
    },
  },
};

const staggerItem = {
  hidden: { opacity: 0, scale: 1.05 },
  show: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.11,
      ease: KICK_EASE,
    },
  },
};

const reducedItem = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.08 } },
};

/** True on short viewports (iPhone SE ~667px and below) — keeps the slide
 *  fitting above the bottom ticker without clipping. Matches the `h-sm`
 *  Tailwind screen. SSR-safe: starts false, corrects on mount. */
function useShortViewport(): boolean {
  const [short, setShort] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-height: 700px)");
    const update = () => setShort(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return short;
}

export function EventSlide({
  event,
  sessionLabel,
  nextEvent,
  backgroundOnly = false,
  contentOnly = false,
  enableCursorGlow = false,
  entranceActive = true,
}: {
  event: Event;
  sessionLabel?: string;
  nextEvent?: Event | null;
  backgroundOnly?: boolean;
  contentOnly?: boolean;
  enableCursorGlow?: boolean;
  /** When false, the element stagger stays hidden — used to hold the first
   *  slide until the opening globe releases it. */
  entranceActive?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const shortViewport = useShortViewport();
  const itemVariant = reduceMotion ? reducedItem : staggerItem;
  const lineup = [...(event.lineup_slots ?? [])].sort(
    (a, b) => a.billing_order - b.billing_order,
  );
  const dateLabel = formatEventDate(event.date_start);
  const doors = formatDoorsTime(event.date_start);
  const priceText = formatPrice(event.price_from, event.price_currency);
  const priceIsNumeric = event.price_from != null && event.price_from > 0;
  if (backgroundOnly) {
    return (
      <div className="absolute inset-0">
        <EventBackground event={event} enableCursorGlow={enableCursorGlow} />
      </div>
    );
  }

  const MotionTag = reduceMotion ? "div" : motion.div;

  return (
    <article className="relative h-[100dvh] w-full overflow-hidden bg-transparent text-primary">
      {!contentOnly ? (
        <EventBackground event={event} enableCursorGlow={enableCursorGlow} />
      ) : null}

      <div className="relative z-10 flex h-full flex-col">
        <header className="flex items-start justify-between gap-2 px-3 pr-11 pt-[4rem] max-[380px]:px-2.5 max-[380px]:pr-10 max-[380px]:pt-[3.75rem] h-sm:pt-[3.4rem] md:px-8 md:pr-8 md:pt-[4.5rem]">
          <p className="min-w-0 flex-1 truncate font-mono text-[10px] uppercase tracking-data text-muted max-[380px]:text-[9px]">
            {sessionLabel ?? `${event.title} — ${event.city}`}
          </p>
          <div className="flex shrink-0 items-center gap-1.5 max-[380px]:gap-1">
            <FavoriteButton eventId={event.id} compact />
            <div className="border border-accent bg-accent px-2 py-1 font-mono text-[10px] font-semibold tracking-data text-base max-[380px]:px-1.5 max-[380px]:py-0.5 max-[380px]:text-[9px]">
              {dateLabel}
            </div>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-1 h-sm:content-between md:grid-cols-[minmax(0,1.7fr)_minmax(280px,0.9fr)]">
          <MotionTag
            className="relative flex min-h-0 flex-col justify-center px-3 pb-[5.5rem] pt-4 max-[380px]:px-2.5 max-[380px]:pb-20 max-[380px]:pt-2 h-sm:justify-start h-sm:pb-3 h-sm:pt-1 md:px-10 md:pb-20 md:pt-8 lg:px-14"
            variants={reduceMotion ? undefined : staggerContainer}
            initial={reduceMotion ? undefined : "hidden"}
            animate={
              reduceMotion ? undefined : entranceActive ? "show" : "hidden"
            }
          >
            <p
              className="pointer-events-none absolute left-2 top-1/2 hidden origin-left -translate-y-1/2 -rotate-90 font-mono text-[10px] uppercase tracking-data text-dim md:left-4 md:block"
              aria-hidden
            >
              techno <span className="text-accent">/</span> makina —{" "}
              {event.city.toLowerCase()}
            </p>

            <MotionTag variants={reduceMotion ? undefined : itemVariant}>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-data text-accent-secondary max-[380px]:mb-1.5 max-[380px]:text-[9px] h-sm:mb-1 md:ml-6">
                {event.genre_tags.map((g) => g.toUpperCase()).join(" · ")}
              </p>
            </MotionTag>

            <MotionTag variants={reduceMotion ? undefined : itemVariant}>
              <SlideTitle title={event.title} compact={shortViewport} />
            </MotionTag>

            {event.subtitle ? (
              <MotionTag variants={reduceMotion ? undefined : itemVariant}>
                <p className="mt-3 line-clamp-3 max-w-xl text-balance font-body text-sm leading-relaxed text-primary/90 max-[380px]:mt-2 max-[380px]:text-xs h-sm:mt-1.5 h-sm:line-clamp-1 md:ml-6 md:mt-6 md:line-clamp-none md:text-base">
                  {event.subtitle}
                </p>
              </MotionTag>
            ) : null}

            <MotionTag variants={reduceMotion ? undefined : itemVariant}>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-data text-muted max-[380px]:mt-3 max-[380px]:text-[9px] h-sm:mt-2 md:ml-6 md:mt-6">
                {event.venue_name.toUpperCase()} —{" "}
                <span className="font-semibold text-primary">
                  {event.city.toUpperCase()}
                </span>{" "}
                · PUERTAS {doors}
              </p>
            </MotionTag>

            <MotionTag variants={reduceMotion ? undefined : itemVariant}>
              <div className="mt-5 max-[380px]:mt-4 h-sm:mt-2.5 h-xs:hidden md:ml-6 md:mt-8">
                <Link
                  href={`/eventos/${event.slug}`}
                  className="font-mono text-[10px] uppercase tracking-data text-muted underline-offset-4 hover:text-accent-secondary hover:underline"
                >
                  Ver ficha completa →
                </Link>
              </div>
            </MotionTag>
          </MotionTag>

          <MotionTag
            className="ticket-stub relative flex min-h-0 flex-col border-t border-border-subtle bg-base/55 px-3 py-4 backdrop-blur-md max-[380px]:px-2.5 max-[380px]:py-3 h-sm:pb-9 h-sm:pt-2 md:border-l md:border-t-0 md:px-6 md:py-6"
            variants={reduceMotion ? undefined : staggerContainer}
            initial={reduceMotion ? undefined : "hidden"}
            animate={
              reduceMotion ? undefined : entranceActive ? "show" : "hidden"
            }
          >
            <MotionTag variants={reduceMotion ? undefined : itemVariant}>
              <div className="min-h-0 flex-1">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-data text-dim h-sm:mb-1">
                  Lineup
                </p>
                <ExpandableLineup
                  lineup={lineup}
                  initialCount={shortViewport ? 2 : 4}
                  compact
                />
              </div>
            </MotionTag>

            <MotionTag
              className="mt-4 shrink-0 space-y-3 border-t border-border-subtle pt-4 h-sm:mt-2 h-sm:space-y-2 h-sm:pt-2"
              variants={reduceMotion ? undefined : itemVariant}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-data text-dim">
                  Entrada
                </span>
                {priceIsNumeric ? (
                  <span className="font-display text-3xl leading-none text-primary max-[380px]:text-2xl h-sm:text-2xl">
                    {priceText}
                  </span>
                ) : (
                  <span className="text-right font-mono text-[11px] uppercase leading-tight tracking-data text-primary">
                    {priceText}
                  </span>
                )}
              </div>

              {event.ticket_url ? (
                <ButtonLink
                  href={event.ticket_url}
                  external
                  className="w-full py-4 text-base h-sm:py-2.5"
                >
                  Comprar entradas
                </ButtonLink>
              ) : (
                <Button
                  disabled
                  className="w-full py-4 text-base h-sm:py-2.5"
                  variant="outline"
                >
                  Próximamente
                </Button>
              )}
            </MotionTag>
          </MotionTag>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-20 overflow-hidden border-t border-border-subtle bg-base/80 py-2 backdrop-blur-sm h-sm:py-1">
          <div className="ticker-track flex whitespace-nowrap font-mono text-[10px] uppercase tracking-data text-muted">
            <TickerContent event={event} nextEvent={nextEvent} />
            <TickerContent event={event} nextEvent={nextEvent} />
          </div>
        </div>

        {event.background_media_credit ? (
          <p className="absolute bottom-11 left-3 z-20 max-w-[70%] truncate font-mono text-[9px] uppercase tracking-data text-dim max-[380px]:bottom-10 max-[380px]:left-2.5 h-sm:hidden md:bottom-10 md:left-8 md:max-w-none">
            Fondo: {event.background_media_credit}
            {event.background_media_license
              ? ` · ${event.background_media_license}`
              : ""}
          </p>
        ) : null}

        <span className="sr-only">{cityInitials(event.city)}</span>
      </div>
    </article>
  );
}

function TickerContent({
  event,
  nextEvent,
}: {
  event: Event;
  nextEvent?: Event | null;
}) {
  return (
    <span className="mx-8 inline-flex gap-8">
      <span>
        <span className="text-accent">{event.title}</span> —{" "}
        {formatEventDate(event.date_start)} — {event.venue_name.toUpperCase()},{" "}
        {event.city.toUpperCase()}
      </span>
      {nextEvent ? (
        <span>
          <span className="text-accent">Próximo</span> — {nextEvent.title} —{" "}
          {formatEventDate(nextEvent.date_start)} — {nextEvent.city.toUpperCase()}
        </span>
      ) : null}
    </span>
  );
}
