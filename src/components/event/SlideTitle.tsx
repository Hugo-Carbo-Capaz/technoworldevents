"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
  getTitleAccent,
  initialTitleFontPx,
  TITLE_FONT_MAX_PX,
  TITLE_FONT_MIN_PX,
} from "@/lib/events/slide-title";

export function SlideTitle({
  title,
  compact = false,
}: {
  title: string;
  /** Short viewports — allow the fit to go smaller so nothing clips. */
  compact?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const [fontSize, setFontSize] = useState(() => initialTitleFontPx(title));
  const { head, accent, useAccent } = getTitleAccent(title);
  const minFontPx = compact ? 20 : TITLE_FONT_MIN_PX;

  useLayoutEffect(() => {
    const container = containerRef.current;
    const text = textRef.current;
    if (!container || !text) return;

    const fit = () => {
      let low = minFontPx;
      let high = TITLE_FONT_MAX_PX;
      let best = minFontPx;

      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        text.style.fontSize = `${mid}px`;
        const overflows =
          text.scrollHeight > container.clientHeight + 1 ||
          text.scrollWidth > container.clientWidth + 1;
        if (overflows) {
          high = mid - 1;
        } else {
          best = mid;
          low = mid + 1;
        }
      }

      setFontSize(best);
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(container);
    return () => observer.disconnect();
  }, [title, minFontPx]);

  return (
    <div
      ref={containerRef}
      className="max-h-[min(34vh,13.5rem)] w-full min-w-0 overflow-hidden pr-1 max-[380px]:max-h-[min(30vh,10.5rem)] h-sm:max-h-[7.5rem] h-sm:max-[380px]:max-h-[6.75rem] h-xs:max-h-[5.5rem] md:ml-6 md:max-h-[min(42vh,22rem)]"
    >
      <h1
        ref={textRef}
        className="font-display leading-[0.88] tracking-tight break-words [overflow-wrap:anywhere] max-[380px]:leading-[0.9]"
        style={{ fontSize: `${fontSize}px` }}
      >
        <span className="text-primary">{head}</span>
        {useAccent ? <span className="text-accent">{accent}</span> : null}
      </h1>
    </div>
  );
}
