export function formatTime(iso: string | null | undefined): string {
  return iso ? `${iso.replace("T", " ").slice(0, 19)} UTC` : "—";
}

// "34 s", "12 min", "1.5 h", "3 d": short enough to sit between two attempts.
export function formatSpan(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000));
  if (seconds < 60) return `${seconds} s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  if (seconds < 86_400) return `${Number((seconds / 3600).toFixed(1))} h`;
  return `${Math.round(seconds / 86_400)} d`;
}

export function formatAgo(iso: string, now = Date.now()): string {
  const ms = now - Date.parse(iso);
  return ms < 5000 ? "just now" : `${formatSpan(ms)} ago`;
}

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function canReplay(status: string): boolean {
  return status === "dead" || status === "delivered";
}
