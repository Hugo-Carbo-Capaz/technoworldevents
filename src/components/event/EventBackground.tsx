"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Event } from "@/lib/types";
import { GrainOverlay } from "@/components/ui/GrainOverlay";
import { CursorGlow } from "@/components/event/CursorGlow";

function isInstagram(url: string) {
  return /instagram\.com/i.test(url);
}

function isTikTok(url: string) {
  return /tiktok\.com/i.test(url);
}

export function EventBackground({
  event,
  enableCursorGlow = false,
  priority = false,
}: {
  event: Event;
  enableCursorGlow?: boolean;
  priority?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  // The background media is decorative and heavy (stock clips run 2–4 MB).
  // On the non-priority surfaces (the homepage slideshow, where the LCP is the
  // headline text) it only mounts once the page has finished loading, so it
  // never steals bandwidth from the critical render. The priority hero on an
  // event page renders it up front — there it *is* the largest element, so the
  // sooner it is discovered and buffered the better.
  const [mediaReady, setMediaReady] = useState(priority);
  useEffect(() => {
    if (priority || document.readyState === "complete") {
      setMediaReady(true);
      return;
    }
    const cap = window.setTimeout(() => setMediaReady(true), 2500);
    const onLoad = () => setMediaReady(true);
    window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.clearTimeout(cap);
      window.removeEventListener("load", onLoad);
    };
  }, [priority]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reducedMotion) {
      video.pause();
      video.currentTime = 0;
    } else {
      void video.play().catch(() => {
        /* autoplay may be blocked — still show poster frame */
      });
    }
  }, [reducedMotion, event.id, event.background_media_url]);

  const type = event.background_media_type;
  const mediaUrl = event.background_media_url;
  const embedUrl = event.background_embed_url;

  return (
    <div className="absolute inset-0 overflow-hidden bg-base">
      {type === "official_embed" && embedUrl && mediaReady ? (
        <div className="absolute inset-0 flex items-center justify-center bg-base p-6 md:p-12">
          <div className="ticket-stub relative w-full max-w-xl border border-border-medium bg-black/60 p-3 backdrop-blur-md">
            {isInstagram(embedUrl) ? (
              <iframe
                title="Instagram embed"
                src={`https://www.instagram.com/p/${extractIgId(embedUrl)}/embed`}
                className="h-[480px] w-full border-0"
                loading="lazy"
                allow="encrypted-media; picture-in-picture"
              />
            ) : isTikTok(embedUrl) ? (
              <iframe
                title="TikTok embed"
                src={`https://www.tiktok.com/embed/v2/${extractTikTokId(embedUrl)}`}
                className="h-[580px] w-full border-0"
                loading="lazy"
                allow="encrypted-media; picture-in-picture"
              />
            ) : (
              <a
                href={embedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs uppercase tracking-data text-accent-secondary"
              >
                Ver post oficial
              </a>
            )}
          </div>
        </div>
      ) : type === "promoter_image" && mediaUrl ? (
        <Image
          src={mediaUrl}
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
          {...(priority ? { priority: true } : { loading: "lazy" })}
        />
      ) : mediaUrl && mediaReady ? (
        <video
          key={mediaUrl}
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={mediaUrl}
          poster={event.cover_image_url ?? undefined}
          muted
          loop
          playsInline
          autoPlay={!reducedMotion}
          preload={priority ? "auto" : "metadata"}
        />
      ) : (
        <div className="absolute inset-0 bg-base" />
      )}

      {type !== "official_embed" ? (
        <>
          <div className="media-overlay absolute inset-0 z-[1]" />
          <div className="vignette absolute inset-0 z-[2]" />
          <div className="scanlines absolute inset-0 z-[3] opacity-40" />
          <GrainOverlay />
          {enableCursorGlow ? <CursorGlow /> : null}
        </>
      ) : (
        <>
          <div className="scanlines absolute inset-0 z-[3] opacity-20" />
          <GrainOverlay opacity={0.04} />
        </>
      )}
    </div>
  );
}

function extractIgId(url: string): string {
  const match = url.match(/\/(p|reel|tv)\/([^/?#]+)/i);
  return match?.[2] ?? "";
}

function extractTikTokId(url: string): string {
  const match = url.match(/\/video\/(\d+)/i);
  return match?.[1] ?? "";
}
