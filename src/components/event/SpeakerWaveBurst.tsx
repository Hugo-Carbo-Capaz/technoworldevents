"use client";

const WAVE_COUNT = 3;

/** Abstract speaker + expanding rings — bass-hit visual on slide change. */
export function SpeakerWaveBurst() {
  return (
    <div
      className="speaker-wave-burst pointer-events-none absolute bottom-[16%] left-[5%] z-[85] h-sm:hidden md:bottom-[20%] md:left-[8%]"
      aria-hidden
    >
      <div className="relative h-11 w-11 max-[380px]:h-9 max-[380px]:w-9">
        <svg
          viewBox="0 0 64 64"
          className="speaker-wave-icon relative z-[1] h-full w-full text-accent opacity-90"
          fill="currentColor"
        >
          <rect x="6" y="18" width="30" height="28" rx="2.5" opacity="0.92" />
          <path d="M36 26 L54 16 V48 L36 38 Z" opacity="0.88" />
          <rect
            x="11"
            y="24"
            width="7"
            height="16"
            rx="1.5"
            className="text-accent-secondary"
            opacity="0.65"
          />
        </svg>
        {Array.from({ length: WAVE_COUNT }, (_, i) => (
          <span
            key={i}
            className="speaker-wave-ring absolute left-1/2 top-1/2 rounded-full border-2 border-accent"
            style={{ animationDelay: `${i * 42}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
