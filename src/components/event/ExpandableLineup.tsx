"use client";

import { useState } from "react";
import type { EventArtist } from "@/lib/types";
import { ArtistNameLink } from "@/components/event/ArtistNameLink";
import {
  hasSpotifyMatch,
  SpotifyArtistAvatar,
} from "@/components/event/SpotifyArtistAvatar";
import { SpotifyArtistLink } from "@/components/event/SpotifyArtistLink";
import { formatFollowers } from "@/lib/format";

type ExpandableLineupProps = {
  lineup: EventArtist[];
  /** Artists shown before "+N más" — 4 for slideshow panel, 5 for detail. */
  initialCount?: number;
  /** Compact row style for slideshow right panel. */
  compact?: boolean;
};

export function ExpandableLineup({
  lineup,
  initialCount = 4,
  compact = false,
}: ExpandableLineupProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? lineup : lineup.slice(0, initialCount);
  const hiddenCount = lineup.length - initialCount;

  if (!lineup.length) {
    return (
      <p className="font-body text-sm text-muted">Line-up por confirmar</p>
    );
  }

  return (
    <>
      <ul className={compact ? "space-y-0" : "space-y-3"}>
        {visible.map((slot) => {
          const spotify = hasSpotifyMatch(slot.artist);
          if (compact) {
            return (
              <li
                key={`${slot.artist_id}-${slot.billing_order}`}
                className="group/lineup -mx-1 border-l-2 border-transparent px-1 transition-colors hover:border-accent"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border-subtle/60 py-1.5">
                  <div className="flex min-w-0 items-center gap-2">
                    {spotify ? (
                      <SpotifyArtistAvatar artist={slot.artist} />
                    ) : null}
                    <p className="truncate font-body text-sm font-semibold uppercase tracking-wide text-primary">
                      <ArtistNameLink artist={slot.artist} />
                    </p>
                  </div>
                  {slot.set_time ? (
                    <span className="shrink-0 font-mono text-[9px] tracking-data text-dim">
                      {slot.set_time}
                    </span>
                  ) : null}
                </div>
              </li>
            );
          }

          return (
            <li
              key={`${slot.artist_id}-${slot.billing_order}`}
              className="group flex items-center gap-3 border-b border-border-subtle pb-3"
            >
              {spotify ? (
                <SpotifyArtistAvatar artist={slot.artist} size="md" />
              ) : null}
              <div className="min-w-0 flex-1">
                <p className="truncate font-body text-sm font-semibold uppercase tracking-wide">
                  <ArtistNameLink artist={slot.artist} />
                </p>
                <p className="font-mono text-[10px] uppercase tracking-data text-muted">
                  {slot.set_time ?? "—"}
                  {slot.stage ? ` · ${slot.stage}` : ""}
                  {spotify ? (
                    <>
                      {" · "}
                      {formatFollowers(slot.artist?.spotify_followers ?? null)}{" "}
                      followers
                    </>
                  ) : null}
                </p>
              </div>
              {spotify ? (
                <SpotifyArtistLink
                  artist={slot.artist}
                  className="font-mono text-[10px] uppercase tracking-data text-accent-secondary opacity-80 hover:underline"
                />
              ) : null}
            </li>
          );
        })}
      </ul>

      {!expanded && hiddenCount > 0 ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-2 font-mono text-[10px] uppercase tracking-data text-accent-secondary hover:text-accent"
        >
          +{hiddenCount} más
        </button>
      ) : null}
    </>
  );
}
