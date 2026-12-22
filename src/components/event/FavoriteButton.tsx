"use client";

import { useFavorites } from "@/hooks/useFavorites";

export function FavoriteButton({
  eventId,
  className = "",
  compact = false,
}: {
  eventId: string;
  className?: string;
  compact?: boolean;
}) {
  const { isFavorite, toggle, mounted } = useFavorites();
  const saved = mounted && isFavorite(eventId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(eventId);
      }}
      aria-pressed={saved}
      aria-label={saved ? "Quitar de guardados" : "Guardar evento"}
      className={`inline-flex items-center gap-1.5 border font-mono text-[10px] uppercase tracking-data transition-colors ${
        saved
          ? "border-accent bg-accent/15 text-accent"
          : "border-border-medium text-muted hover:border-accent-secondary hover:text-accent-secondary"
      } ${compact ? "px-2.5 py-1.5" : "px-3 py-2"} ${className}`}
    >
      <span aria-hidden>{saved ? "★" : "☆"}</span>
      {saved ? "Guardado" : "Me interesa"}
    </button>
  );
}
