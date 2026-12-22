"use client";

import { useCallback, useEffect, useState } from "react";
import {
  readFavoriteIds,
  toggleFavoriteId,
  writeFavoriteIds,
} from "@/lib/favorites";

const FAVORITES_EVENT = "techcity-favorites-change";

function dispatchFavoritesChange() {
  window.dispatchEvent(new Event(FAVORITES_EVENT));
}

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  const sync = useCallback(() => {
    setFavoriteIds(readFavoriteIds());
  }, []);

  useEffect(() => {
    sync();
    setMounted(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === "techcity-favorites") sync();
    };
    const onCustom = () => sync();

    window.addEventListener("storage", onStorage);
    window.addEventListener(FAVORITES_EVENT, onCustom);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(FAVORITES_EVENT, onCustom);
    };
  }, [sync]);

  const isFavorite = useCallback(
    (eventId: string) => favoriteIds.includes(eventId),
    [favoriteIds],
  );

  const toggle = useCallback((eventId: string) => {
    const next = toggleFavoriteId(eventId);
    setFavoriteIds(next);
    dispatchFavoritesChange();
    return next;
  }, []);

  const remove = useCallback((eventId: string) => {
    const next = readFavoriteIds().filter((id) => id !== eventId);
    writeFavoriteIds(next);
    setFavoriteIds(next);
    dispatchFavoritesChange();
  }, []);

  return {
    favoriteIds,
    favoriteCount: favoriteIds.length,
    isFavorite,
    toggle,
    remove,
    mounted,
  };
}
