import type { SupabaseClient } from "@supabase/supabase-js";

export type Source = { id: string; name: string; base_url: string; source_type: string; endpoint: string | null; terms_checked: boolean; is_enabled: boolean; default_kind: string | null };
export type FeedItem = { id: string; title: string; link: string; summary: string; published?: string };

const UA = "LotusOnlineServicesBot/1.0 (+contact: lotusonline11@gmail.com)";

function decodeEntities(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const cp = Number.parseInt(hex, 16);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const cp = Number.parseInt(dec, 10);
      return Number.isFinite(cp) && cp > 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : "";
    })
    .replace(/\s+/g, " ")
    .trim();
}

const tag = (block: string, name: string) => {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return m ? decodeEntities(m[1]) : "";
};

export function isSafeFeedUrl(raw: string): boolean {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  if (u.protocol !== "https:") return false;
  const host = u.hostname.toLowerCase();
  if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return false;
  if (host === "::1" || host === "[::1]" || host.startsWith("[fc") || host.startsWith("[fd") || host.startsWith("[fe80")) return false;
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 10 || a === 127 || a === 0) return false;
    if (a === 169 && b === 254) return false;
    if (a === 192 && b === 168) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
  }
  return true;
}

export function parseFeed(xml: string): FeedItem[] {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
  return blocks
    .map((b) => {
      const atomAlt = b.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i)?.[1];
      const atomAny = b.match(/<link[^>]*href=["']([^"']+)["']/i)?.[1];
      const link = decodeEntities(atomAlt ?? atomAny ?? tag(b, "link"));
      return {
        id: tag(b, "guid") || tag(b, "id") || link,
        title: tag(b, "title"),
        link,
        summary: (tag(b, "description") || tag(b, "summary")).slice(0, 500),
        published: tag(b, "pubDate") || tag(b, "updated") || tag(b, "published") || undefined,
      };
    })
    .filter((i) => i.title && /^https?:\/\//i.test(i.link));
}

// Refuse if robots.txt disallows this path for generic crawlers.
export async function robotsAllows(endpoint: string): Promise<boolean> {
  if (!isSafeFeedUrl(endpoint)) return false;
  try {
    const u = new URL(endpoint);
    const r = await fetch(`${u.origin}/robots.txt`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return true; // no robots.txt published
    let applies = false; const disallow: string[] = [];
    for (const line of (await r.text()).split("\n")) {
      const [k, ...rest] = line.split("#")[0].split(":"); const v = rest.join(":").trim(); const key = k.trim().toLowerCase();
      if (key === "user-agent") applies = v === "*";
      else if (applies && key === "disallow" && v) disallow.push(v);
    }
    return !disallow.some((d) => u.pathname.startsWith(d));
  } catch { return false; }
}

export async function runSource(db: SupabaseClient, src: Source): Promise<{ added: number; skipped: number; error?: string }> {
  if (!src.is_enabled || !src.terms_checked) return { added: 0, skipped: 0, error: "Source is not enabled or its terms have not been confirmed." };
  if (src.source_type !== "rss" || !src.endpoint || !isSafeFeedUrl(src.endpoint)) return { added: 0, skipped: 0, error: "Only public https RSS/Atom feeds are fetched automatically." };
  if (!(await robotsAllows(src.endpoint))) return { added: 0, skipped: 0, error: "robots.txt does not allow automated access to this feed." };

  let xml: string;
  try {
    const r = await fetch(src.endpoint, { headers: { "User-Agent": UA, Accept: "application/rss+xml, application/atom+xml, application/xml" }, signal: AbortSignal.timeout(15000), redirect: "follow" });
    if (!r.ok) return { added: 0, skipped: 0, error: `Feed returned HTTP ${r.status}.` };
    if (r.url && !isSafeFeedUrl(r.url)) return { added: 0, skipped: 0, error: "Feed redirected to an unsafe URL." };
    xml = (await r.text()).slice(0, 2_000_000);
  } catch { return { added: 0, skipped: 0, error: "Could not reach the feed." }; }

  const items = parseFeed(xml).slice(0, 50);
  let added = 0, skipped = 0;
  for (const it of items) {
    const { error } = await db.from("import_logs").insert({ source_id: src.id, external_id: it.id.slice(0, 500), source_url: it.link, raw_title: it.title.slice(0, 300), raw_payload: it, review_status: "pending" });
    if (error) skipped++; else added++; // unique(source_id, external_id) makes re-runs safe
  }
  await db.from("external_sources").update({ last_run_at: new Date().toISOString() }).eq("id", src.id);
  return { added, skipped };
}
