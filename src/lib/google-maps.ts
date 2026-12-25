import type { WeddingEvent } from "@/types/database";

type MapsEvent = Pick<
  WeddingEvent,
  "google_maps_url" | "venue_name" | "address" | "city"
>;

const GOOGLE_MAPS_HOSTS = new Set([
  "google.com",
  "www.google.com",
  "maps.google.com",
  "maps.app.goo.gl",
]);

function buildSearchUrl(query: string) {
  const url = new URL("https://www.google.com/maps/search/");
  url.searchParams.set("api", "1");
  url.searchParams.set("query", query);
  return url.toString();
}

export function buildGoogleMapsUrl(event: MapsEvent) {
  const configuredUrl = event.google_maps_url?.trim();

  if (configuredUrl) {
    try {
      const url = new URL(configuredUrl);
      const isGoogleMapsUrl =
        url.protocol === "https:" &&
        GOOGLE_MAPS_HOSTS.has(url.hostname) &&
        (url.hostname === "maps.app.goo.gl" ||
          url.pathname.startsWith("/maps") ||
          (url.hostname === "maps.google.com" &&
            url.pathname === "/" &&
            url.searchParams.has("q")));

      if (isGoogleMapsUrl) {
        const legacyQuery =
          url.hostname === "maps.google.com" && url.pathname === "/"
            ? url.searchParams.get("q")
            : null;

        return legacyQuery ? buildSearchUrl(legacyQuery) : configuredUrl;
      }
    } catch {
      // Fall back to the event address when the configured URL is malformed.
    }
  }

  const query = [event.venue_name, event.address, event.city]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");

  return query ? buildSearchUrl(query) : null;
}

export function buildGoogleMapsEmbedUrl(event: MapsEvent): string | null {
  const configuredUrl = event.google_maps_url?.trim();
  if (configuredUrl) {
    const coordsMatch = configuredUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (coordsMatch) {
      return `https://maps.google.com/maps?q=${coordsMatch[1]},${coordsMatch[2]}&z=16&output=embed`;
    }
  }

  const query = [event.venue_name, event.address, event.city]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");

  if (!query) return null;
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
}