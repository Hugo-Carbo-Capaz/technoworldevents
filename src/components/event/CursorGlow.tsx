"use client";

import { useReducedMotion } from "framer-motion";
import { useCallback, useRef } from "react";

export function CursorGlow({ className = "" }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const glowRef = useRef<HTMLDivElement>(null);

  const onMove = useCallback(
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

  const onLeave = useCallback(() => {
    if (!glowRef.current) return;
    glowRef.current.style.opacity = "0";
  }, []);

  if (reduceMotion) return null;

  return (
    <div
      className={`absolute inset-0 z-[4] ${className}`}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      aria-hidden
    >
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(255, 45, 85, 0.22), transparent 42%)",
        }}
      />
    </div>
  );
}
