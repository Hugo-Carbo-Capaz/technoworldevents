"use client";

import dynamic from "next/dynamic";
import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { setIntroPhase } from "@/components/intro/intro-phase";
import { canRunWebGLIntro, prefersReducedMotion } from "@/lib/webgl";

const SESSION_KEY = "twe-intro-seen";
/** Globe spins on its own for this long before the sequence auto-starts. */
const AUTO_START_MS = 2400;
/** Camera dive through the globe (visually ~matches EXIT_DURATION_S). */
const DIVE_MS = 320;
/** The "TECNO WORLD EVENTS" brand beat. */
const BRAND_MS = 780;
/** A skip during the beat is honoured only after the wordmark has been
 *  fully on screen this long (past its entrance + a clear hold). */
const BRAND_MIN_VISIBLE_MS = 520;
/** Overlay stays this long after the wordmark starts leaving, so it exits
 *  over the emerging first slide instead of cutting. */
const HANDOFF_MS = 470;
/** Cursor travel (px) that counts as "the visitor wants in". */
const INTENT_MOVE_PX = 55;

/** three + @react-three/fiber live only in this lazy chunk. */
const GlobeScene = dynamic(() => import("@/components/intro/GlobeScene"), {
  ssr: false,
  loading: () => null,
});

class SceneBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// 0 holding · 1 dive · 2 brand beat · 3 done (slide emerges)
type Step = 0 | 1 | 2 | 3;
const STEP_PHASE = ["holding", "opening", "brand", "done"] as const;

export function GlobeIntro() {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<Step>(0);
  const stepRef = useRef<Step>(0);
  stepRef.current = step;
  // When the brand wordmark first hit the screen — a skip during the beat
  // is only honoured once it has been fully visible for a moment.
  const brandShownAt = useRef(0);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) {
      setIntroPhase("done");
      return;
    }

    // Mark seen up front: a fast skip or an internal navigation during the
    // first frame must never replay the intro.
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* private mode: it just won't persist across reloads */
    }

    if (prefersReducedMotion() || !canRunWebGLIntro()) {
      setIntroPhase("done"); // silent fallback → release the slideshow now
      return;
    }

    setMounted(true);
  }, []);

  // Mirror the step to the shared phase store — only once the intro is
  // actually running, so a fallback that set "done" isn't clobbered.
  useEffect(() => {
    if (!mounted) return;
    setIntroPhase(STEP_PHASE[step]);
  }, [mounted, step]);

  // Drive the sequence: dive → brand → done → unmount. Every non-fallback
  // path runs the full brand beat — a skip only cuts the globe spin.
  useEffect(() => {
    if (!mounted) return;
    if (step === 1) {
      const t = window.setTimeout(() => setStep(2), DIVE_MS);
      return () => window.clearTimeout(t);
    }
    if (step === 2) {
      brandShownAt.current = Date.now();
      const t = window.setTimeout(() => setStep(3), BRAND_MS);
      return () => window.clearTimeout(t);
    }
    if (step === 3) {
      const t = window.setTimeout(() => setMounted(false), HANDOFF_MS);
      return () => window.clearTimeout(t);
    }
  }, [mounted, step]);

  // Auto-start once the globe has had its beat.
  useEffect(() => {
    if (!mounted || step !== 0) return;
    const t = window.setTimeout(() => setStep(1), AUTO_START_MS);
    return () => window.clearTimeout(t);
  }, [mounted, step]);

  /** A skip only ever accelerates the slow part:
   *  - holding → cut the globe spin, but still run dive + full wordmark
   *  - dive    → let it finish (no-op)
   *  - brand   → jump to the slide only once the wordmark has been fully
   *              on screen for a beat; ignored in its first moments
   *  So a first-time visitor always sees the complete brand moment. */
  const dismiss = useCallback(() => {
    const s = stepRef.current;
    if (s === 0) {
      setStep(1);
      return;
    }
    if (
      s === 2 &&
      brandShownAt.current > 0 &&
      Date.now() - brandShownAt.current >= BRAND_MIN_VISIBLE_MS
    ) {
      setStep(3);
    }
  }, []);

  const bail = useCallback(() => {
    // WebGL failed at runtime — drop everything immediately, no animation.
    setIntroPhase("done");
    setStep(3);
    setMounted(false);
  }, []);

  // Deliberate-pointer skip. Desktop needs accumulated cursor travel so a
  // resting-mouse tremor can't close it; touch skips on first finger-down.
  useEffect(() => {
    if (!mounted || step >= 3) return;

    let travelled = 0;
    let last: { x: number; y: number } | null = null;

    const onMouseMove = (e: MouseEvent) => {
      if (last) {
        travelled += Math.hypot(e.clientX - last.x, e.clientY - last.y);
      }
      last = { x: e.clientX, y: e.clientY };
      if (travelled >= INTENT_MOVE_PX) dismiss();
    };
    const onTouchStart = () => dismiss();

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchstart", onTouchStart);
    };
  }, [mounted, step, dismiss]);

  // Hold the page still while the intro owns the screen.
  useEffect(() => {
    if (!mounted) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [mounted]);

  if (!mounted) return null;

  const diving = step >= 1;
  const showBrand = step === 2;

  return (
    <div
      className="fixed inset-0 z-[900] cursor-pointer overflow-hidden bg-[#050404] transition-opacity duration-300 ease-in"
      style={{
        opacity: step >= 3 ? 0 : 1,
        transitionDelay: step >= 3 ? "120ms" : "0ms",
      }}
      role="dialog"
      aria-label="Animación de introducción"
      onClick={dismiss}
    >
      <SceneBoundary onError={bail}>
        <GlobeScene exiting={diving} onError={bail} />
      </SceneBoundary>

      <AnimatePresence>
        {showBrand ? (
          <motion.div
            key="brand"
            className="pointer-events-none absolute inset-0 flex items-center justify-center px-6"
            initial={{ opacity: 0, scale: 1.18 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.42 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              className="pointer-events-none absolute h-[60vmin] w-[60vmin] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,45,85,0.42), transparent 62%)",
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [0, 0.55, 0.16], scale: [0.5, 1.15, 1] }}
              transition={{ duration: 0.55, ease: "easeOut" }}
            />
            <h2 className="relative text-center font-display text-[clamp(2.6rem,12.5vw,7.5rem)] leading-[0.88] tracking-tight text-primary">
              TECNO WORLD <span className="text-accent">EVENTS</span>
            </h2>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        onClick={dismiss}
        className="absolute bottom-8 right-6 z-[1] border border-border-medium bg-base/70 px-4 py-2 font-mono text-[10px] uppercase tracking-data text-muted backdrop-blur-sm transition-colors hover:border-accent hover:text-accent md:bottom-10 md:right-10"
      >
        Saltar intro
      </button>
    </div>
  );
}
