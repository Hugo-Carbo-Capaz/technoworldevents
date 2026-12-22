import { slugify } from "@/lib/format";

export function artistToSlug(name: string): string {
  return slugify(name);
}

export function artistToPath(name: string): string {
  return `/artistas/${artistToSlug(name)}`;
}
