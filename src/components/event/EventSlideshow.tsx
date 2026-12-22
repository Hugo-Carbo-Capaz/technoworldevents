"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Event } from "@/lib/types";
import { EventSlide } from "@/components/event/EventSlide";
import { SpeakerWaveBurst } from "@/components/event/SpeakerWaveBurst";
import { useIntroPhase } from "@/components/intro/intro-phase";

const STEP_LOCK_MS = 260;
const STEP_LOCK_REDUCED_MS = 80;
/** Slide's element stagger starts this long after the globe begins opening,
 *  so the title/lineup surface *as* the slide grows, not before or after. */
const EMERGE_STAGGER_DELAY_MS = 70;
/** Safety net: never keep the first slide hidden longer than this. */
const EMERGE_MAX_HOLD_MS = 6000;

/** Photosensitivity-safe: 2 brief pulses, low-contrast warm tint, ~100ms total */
function StrobeFlash() {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-[90]"
      aria-hidden
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.16, 0.05, 0.12, 0] }}
      transition={{
        duration: 0.1,
        times: [0, 0.18, 0.48, 0.72, 1],
        ease: "linear",
      }}
      style={{ backgroundColor: "rgba(220, 214, 206, 0.55)" }}
    />
  );
}

const KICK_EASE = [0.18, 0, 0.82, 1] as const;

/** Three transition variants — random per slide change; reduced-motion = fade only. */
export const SLIDE_TRANSITION_VARIANTS = [
  "flash-glitch-punch",
  "glitch-only",
  "hard-cut",
] as const;

export type SlideTransitionVariant = (typeof SLIDE_TRANSITION_VARIANTS)[number];

export const SLIDE_TRANSITION_VARIANT_COUNT = SLIDE_TRANSITION_VARIANTS.length;

function pickTransitionVariant(
  exclude?: SlideTransitionVariant,
): SlideTransitionVariant {
  const pool = exclude
    ? SLIDE_TRANSITION_VARIANTS.filter((v) => v !== exclude)
    : SLIDE_TRANSITION_VARIANTS;
  return pool[Math.floor(Math.random() * pool.length)] ?? "flash-glitch-punch";
}

const CONTENT_GLITCH_CLASS: Record<SlideTransitionVariant, string> = {
  "flash-glitch-punch": "slide-glitch-enter",
  "glitch-only": "slide-glitch-sharp",
  "hard-cut": "slide-glitch-slice",
};

export function EventSlideshow({ events }: { events: Event[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [transitionVariant, setTransitionVariant] =
    useState<SlideTransitionVariant>("flash-glitch-punch");
  const locking = useRef(false);
  const touchStartY = useRef<number | null>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // --- Opening-globe choreography -------------------------------------------
  // The first slide stays scaled-down + hidden through the whole globe +
  // wordmark sequence (holding / opening / brand); on `done` it grows out of
  // the same focal point and its element stagger fires. `clientReady` keeps
  // SSR / first paint phase-agnostic so there is no hydration mismatch, and
  // `sequencePlayed` distinguishes the real sequence from a fallback jump
  // straight to `done` (which must be instant, no emerge animation).
  const introPhase = useIntroPhase();
  const [clientReady, setClientReady] = useState(false);
  const [staggerReady, setStaggerReady] = useState(false);
  const sequencePlayed = useRef(false);
  useEffect(() => setClientReady(true), []);

  if (introPhase === "opening" || introPhase === "brand") {
    sequencePlayed.current = true;
  }

  const held =
    clientReady &&
    (introPhase === "holding" ||
      introPhase === "opening" ||
      introPhase === "brand");
  const emerging =
    clientReady && introPhase === "done" && sequencePlayed.current;

  useEffect(() => {
    if (!emerging) return;
    const t = window.setTimeout(
      () => setStaggerReady(true),
      EMERGE_STAGGER_DELAY_MS,
    );
    return () => window.clearTimeout(t);
  }, [emerging]);

  useEffect(() => {
    if (!held) return;
    const t = window.setTimeout(() => setStaggerReady(true), EMERGE_MAX_HOLD_MS);
    return () => window.clearTimeout(t);
  }, [held]);

  const entranceActive =
    !held && (staggerReady || !sequencePlayed.current);

  const onSlideMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (reduceMotion || !glowRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      glowRef.current.style.setProperty("--glow-x", `${x}%`);
      glowRef.current.style.setProperty("--glow-y", `${y}%`);
      glowRef.current.style.opacity = "1";
    },
    [reduceMotion],
  );

  const onSlideMouseLeave = useCallback(() => {
    if (!glowRef.current) return;
    glowRef.current.style.opacity = "0";
  }, []);

  const wrapIndex = useCallback(
    (next: number) => {
      if (!events.length) return 0;
      return ((next % events.length) + events.length) % events.length;
    },
    [events.length],
  );

  const goTo = useCallback(
    (next: number, dir?: 1 | -1) => {
      if (!events.length) return;
      const wrapped = wrapIndex(next);
      if (wrapped === index) return;
      setDirection(dir ?? (wrapped > index ? 1 : -1));
      if (!reduceMotion) {
        setTransitionVariant((prev) => pickTransitionVariant(prev));
      }
      setIndex(wrapped);
    },
    [events.length, index, reduceMotion, wrapIndex],
  );

  const step = useCallback(
    (dir: 1 | -1) => {
      if (locking.current) return;
      locking.current = true;
      goTo(index + dir, dir);
      window.setTimeout(() => {
        locking.current = false;
      }, reduceMotion ? STEP_LOCK_REDUCED_MS : STEP_LOCK_MS);
    },
    [goTo, index, reduceMotion],
  );

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 6) return;
      e.preventDefault();
      step(e.deltaY > 0 ? 1 : -1);
    },
    [step],
  );

  useEffect(() => {
    if (!events.length) {
      setIndex(0);
      return;
    }
    setIndex((current) => wrapIndex(current));
  }, [events, wrapIndex]);

  useEffect(() => {
    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [handleWheel]);

  // Lock the document while the slideshow owns the viewport — the scroll
  // gesture drives slide changes, so real page scroll (scrollbar drag,
  // Space/End/PageDown, touch fling, overscroll bounce) must never expose
  // anything below the fixed slide container. Restored on unmount when the
  // user navigates to /listado, /mapa, etc.
  useEffect(() => {
    const html = document.documentElement;
    const { body } = document;
    const prev = {
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
      overscroll: html.style.overscrollBehavior,
    };
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    return () => {
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
      html.style.overscrollBehavior = prev.overscroll;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Vertical deck, but left/right arrows work too (what most people try first).
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, select")) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "PageDown" || e.key === "j") {
        e.preventDefault();
        step(1);
      }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "PageUp" || e.key === "k") {
        e.preventDefault();
        step(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  // Preload next slide media
  useEffect(() => {
    if (!events.length) return;
    const next = events[(index + 1) % events.length];
    if (!next?.background_media_url) return;
    if (next.background_media_type === "promoter_image") {
      const img = new Image();
      img.src = next.background_media_url;
      return;
    }
    // Warm the connection + first frames of the next clip without pulling the
    // whole multi-MB file while the current slide is still the priority.
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.src = next.background_media_url;
    void video.load();
  }, [events, index]);

  if (!events.length) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-base px-6">
        <div className="ticket-stub max-w-md border border-border-subtle px-8 py-12 text-center">
          <p className="font-display text-4xl tracking-tight">SIN EVENTOS</p>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-data text-muted">
            No hay eventos con estos filtros.
          </p>
        </div>
      </div>
    );
  }

  const current = events[index];
  const nextEvent = events[(index + 1) % events.length];
  const progress = (index + 1) / events.length;

  const slideTransition = reduceMotion
    ? { duration: 0.08 }
    : { duration: 0.12, ease: KICK_EASE };

  const bgTransition = reduceMotion
    ? { duration: 0.08 }
    : { duration: 0.16, ease: KICK_EASE };

  const showStrobe =
    !reduceMotion && transitionVariant === "flash-glitch-punch";
  const showScalePunch =
    !reduceMotion && transitionVariant === "flash-glitch-punch";
  const showGlow = !reduceMotion && transitionVariant !== "glitch-only";
  const contentGlitchClass = reduceMotion
    ? ""
    : CONTENT_GLITCH_CLASS[transitionVariant];

  const bgInitial = !reduceMotion && showScalePunch
    ? { scale: 1.05, opacity: 0.82 }
    : transitionVariant === "hard-cut"
      ? { opacity: 0 }
      : { opacity: 0 };
  const bgAnimate = !reduceMotion && showScalePunch
    ? { scale: 1, opacity: 1 }
    : { opacity: 1 };
  const bgExit = !reduceMotion && showScalePunch
    ? { opacity: 0, scale: 1.02 }
    : { opacity: 0 };

  return (
    <motion.div
      className="fixed inset-0 touch-none overflow-hidden bg-base"
      style={{ transformOrigin: "50% 50%" }}
      initial={false}
      animate={{
        scale: held ? 0.42 : 1,
        opacity: held ? 0 : 1,
      }}
      transition={
        emerging
          ? { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
          : { duration: 0 }
      }
      onMouseMove={onSlideMouseMove}
      onMouseLeave={onSlideMouseLeave}
      onTouchStart={(e) => {
        touchStartY.current = e.touches[0]?.clientY ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartY.current == null) return;
        const endY = e.changedTouches[0]?.clientY ?? touchStartY.current;
        const delta = touchStartY.current - endY;
        if (Math.abs(delta) > 28) step(delta > 0 ? 1 : -1);
        touchStartY.current = null;
      }}
    >
      {showGlow ? (
        <div
          ref={glowRef}
          className="pointer-events-none absolute inset-0 z-[8] opacity-0 transition-opacity duration-150"
          style={{
            background:
              "radial-gradient(circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(255, 45, 85, 0.22), transparent 42%)",
          }}
          aria-hidden
        />
      ) : null}

      {showStrobe ? <StrobeFlash key={`strobe-${index}`} /> : null}

      {!reduceMotion ? (
        <SpeakerWaveBurst key={`speaker-${index}`} />
      ) : null}

      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={current.id}
          className="absolute inset-0 overflow-hidden"
          style={{ isolation: "isolate" }}
          custom={direction}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={slideTransition}
        >
          <motion.div
            className="absolute inset-0"
            initial={reduceMotion ? false : bgInitial}
            animate={reduceMotion ? undefined : bgAnimate}
            exit={reduceMotion ? undefined : bgExit}
            transition={bgTransition}
          >
            <EventSlide
              event={current}
              sessionLabel={`${current.title} — SESIÓN`}
              nextEvent={nextEvent}
              backgroundOnly
            />
          </motion.div>

          <div className={`relative z-10 h-full ${contentGlitchClass}`}>
            <EventSlide
              event={current}
              sessionLabel={`${current.title} — SESIÓN`}
              nextEvent={nextEvent}
              contentOnly
              entranceActive={entranceActive}
            />
          </div>
        </motion.div>
      </AnimatePresence>

      <nav
        aria-label="Progreso del slideshow"
        className="absolute right-2 top-1/2 z-50 flex -translate-y-1/2 flex-col items-center gap-1.5 max-[380px]:right-1.5 md:right-5 md:gap-2"
      >
        <div
          className="relative h-20 w-px overflow-hidden bg-border-subtle max-[380px]:h-16 md:h-24"
          aria-hidden
        >
          <motion.div
            className="absolute bottom-0 left-0 w-full origin-bottom bg-accent"
            initial={false}
            animate={{ height: `${progress * 100}%` }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 420, damping: 30 }
            }
          />
        </div>
        <ol className="flex flex-col gap-2">
          {events.map((event, i) => (
            <li key={event.id}>
              <button
                type="button"
                aria-label={`Ir a ${event.title} (${event.city})`}
                aria-current={i === index}
                onClick={() => goTo(i, i > index ? 1 : -1)}
                // 24×24 px hit area (WCAG target size) around the small dot.
                className="group flex min-h-6 min-w-6 items-center justify-center p-0.5"
              >
                <motion.span
                  className={`block rounded-full ${
                    i === index ? "bg-accent" : "bg-dim group-hover:bg-muted"
                  }`}
                  animate={{
                    width: i === index ? 8 : 5,
                    height: i === index ? 8 : 5,
                    opacity: i === index ? 1 : 0.55,
                  }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 520, damping: 28 }
                  }
                />
              </button>
            </li>
          ))}
        </ol>
        <p className="font-mono text-[9px] tracking-data text-dim">
          {String(index + 1).padStart(2, "0")}/
          {String(events.length).padStart(2, "0")}
        </p>
      </nav>
    </motion.div>
  );
}
