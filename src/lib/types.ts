/** Where an event came from. The demo only ships hand-written fixtures. */
export type EventSource = "manual" | "demo";

export type EventStatus = "draft" | "published" | "archived";

export type BackgroundMediaType =
  | "promoter_video"
  | "promoter_image"
  | "official_embed"
  | "stock";

export interface Artist {
  id: string;
  name: string;
  spotify_id: string | null;
  spotify_url: string | null;
  spotify_image_url: string | null;
  spotify_followers: number | null;
  last_spotify_sync_at: string | null;
}

export interface EventArtist {
  event_id: string;
  artist_id: string;
  set_time: string | null;
  stage: string | null;
  billing_order: number;
  artist?: Artist;
}

export interface Event {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  genre_tags: string[];
  date_start: string;
  date_end: string | null;
  venue_name: string;
  city: string;
  region: string;
  price_from: number | null;
  price_currency: string;
  ticket_url: string | null;
  cover_image_url: string | null;
  source: EventSource;
  status: EventStatus;
  background_media_type: BackgroundMediaType;
  background_media_url: string | null;
  background_embed_url: string | null;
  background_media_credit: string | null;
  background_media_license: string | null;
  /** Editorial homepage slideshow flag. */
  is_featured?: boolean;
  created_at: string;
  updated_at: string;
  lineup_slots?: EventArtist[];
}

export interface EventFilters {
  city?: string;
  region?: string;
  genres?: string[];
  dateFrom?: string;
  dateTo?: string;
  priceMin?: number;
  priceMax?: number;
}
