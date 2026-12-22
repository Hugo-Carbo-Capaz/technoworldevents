"use client";

import Link from "next/link";
import { useFavorites } from "@/hooks/useFavorites";

export function FavoritesNavLink({
  onNavigate,
  active,
}: {
  onNavigate?: () => void;
  active: boolean;
}) {
  const { favoriteCount, mounted } = useFavorites();

  return (
    <Link
      href="/guardados"
      onClick={onNavigate}
      className={`relative flex items-center gap-1.5 px-3 py-2 font-mono text-[10px] uppercase tracking-data transition-colors ${
        active
          ? "text-accent before:absolute before:inset-x-3 before:bottom-0 before:h-px before:bg-accent"
          : "text-muted hover:text-accent-secondary"
      }`}
      aria-label={
        mounted && favoriteCount > 0
          ? `Guardados (${favoriteCount})`
          : "Guardados"
      }
    >
      <span aria-hidden>★</span>
      <span className="hidden sm:inline">Guardados</span>
      {mounted && favoriteCount > 0 ? (
        <span className="inline-flex min-w-[1.1rem] items-center justify-center bg-accent px-1 font-mono text-[9px] font-semibold text-base">
          {favoriteCount > 99 ? "99+" : favoriteCount}
        </span>
      ) : null}
    </Link>
  );
}
