export type LiveStatus = "upcoming" | "open" | "closing" | "closed";

function toUtcDay(input: string | Date): number {
  if (typeof input === "string") {
    const m = input.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  const d = new Date(input);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

export function statusOf(last: string | null, start: string | null, now = new Date()): LiveStatus {
  const today = toUtcDay(now);
  if (start && toUtcDay(start) > today) return "upcoming";
  if (!last) return "open";
  const days = Math.round((toUtcDay(last) - today) / 86400000);
  if (days < 0) return "closed";
  if (days <= 7) return "closing";
  return "open";
}

// A verification older than 30 days should not be presented as current.
export function isStale(verified: string | null, now = new Date()) {
  if (!verified) return true;
  return toUtcDay(now) - toUtcDay(verified) > 30 * 86400000;
}

export const kindPath = (kind: string) => (kind === "scheme" ? "/schemes" : kind === "vacancy" ? "/vacancies" : "/updates");
