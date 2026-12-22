"use client";

import { useSyncExternalStore } from "react";

/**
 * Shared choreography state between the opening globe (GlobeIntro) and the
 * slideshow (EventSlideshow), so the globe "opening" and the first slide
 * "emerging" read as one continuous motion.
 *
 *  holding → globe on screen; first slide scaled down + hidden
 *  opening → dismiss fired; camera dives through the globe, it dissolves
 *  brand   → brief full-screen "TECNO WORLD EVENTS" wordmark beat
 *  done    → first slide grows from the centre + normal slideshow
 *
 * Tiny hand-rolled store (no dependency) so it works identically whether
 * imported from a client component or the R3F scene.
 */
export type IntroPhase = "holding" | "opening" | "brand" | "done";

// Starts "holding" on both server and client so hydration never mismatches;
// GlobeIntro's mount effect immediately corrects it to "done" for returning
// visitors / reduced-motion / no-WebGL, or drives it through the sequence.
let phase: IntroPhase = "holding";
const listeners = new Set<() => void>();

const getSnapshot = () => phase;

export function setIntroPhase(next: IntroPhase): void {
  if (next === phase) return;
  phase = next;
  listeners.forEach((listener) => listener());
}

export function useIntroPhase(): IntroPhase {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    getSnapshot,
    getSnapshot,
  );
}
