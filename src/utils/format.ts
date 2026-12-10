/**
 * Formatting, clipboard, and client-side search utilities.
 */

/**
 * Formats a YYYY-MM-DD or ISO timestamp string into "20 Nov 2026".
 * Returns "—" when missing or invalid.
 */
export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Converts an ISO timestamp into a human-friendly relative string ("5 min ago", "3 days ago").
 * Returns "—" when missing or invalid.
 */
export function timeAgo(value?: string | null): string {
  if (!value) return "—";
  const t = new Date(value).getTime();
  if (Number.isNaN(t)) return "—";
  const secs = Math.max(0, Math.round((Date.now() - t) / 1000));
  if (secs < 90) return "just now";
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 48) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} days ago`;
}

/**
 * Copies text to the clipboard.
 * Uses `navigator.clipboard` on HTTPS/localhost and falls back to `execCommand("copy")`
 * for dashboards served over plain HTTP.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }

  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Case-insensitive client-side filter across all primitive fields of an item list.
 */
export function filterBySearch<T extends object>(list: T[], search: string): T[] {
  const q = search.trim().toLowerCase();
  if (!q) return list;
  return list.filter((item) =>
    Object.values(item).some((v) => String(v ?? "").toLowerCase().includes(q))
  );
}
