// Safe Google Maps embed URL extractor & validator.
// Accepts either a direct Google Maps embed URL or a full <iframe src="..."> snippet pasted from Google Maps Share > Embed a map.

const ALLOWED_HOSTS = new Set(["www.google.com", "google.com", "maps.google.com"]);

export function extractMapsEmbedUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim();
  if (!value) return null;

  // If the owner pasted the full <iframe>...</iframe> snippet, extract src="..."
  const iframeMatch = value.match(/<iframe[^>]*\bsrc=["']([^"']+)["']/i);
  if (iframeMatch) value = iframeMatch[1].trim();

  // Decode &amp; that sometimes appears inside copied HTML snippets
  value = value.replace(/&amp;/g, "&");

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:") return null;
  if (!ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) return null;

  const isEmbedPath = parsed.pathname.startsWith("/maps/embed");
  const isOutputEmbed = parsed.pathname.startsWith("/maps") && parsed.searchParams.get("output") === "embed";
  if (!isEmbedPath && !isOutputEmbed) return null;

  return parsed.toString();
}

export function buildFallbackMapsEmbedUrl(query: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
}

export function isValidMapsEmbedInput(raw: string | null | undefined): boolean {
  if (!raw || !raw.trim()) return true;
  return extractMapsEmbedUrl(raw) !== null;
}
