import type { Language } from "../i18n/translations";

/**
 * Formatting, clipboard, and client-side search utilities.
 */

/**
 * Formats a YYYY-MM-DD or ISO timestamp string into a locale-aware date.
 * Returns "—" when missing or invalid.
 */
export function formatDate(value?: string | null, language: Language = "en"): string {
  if (!value) return "—";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  const locale = language === "my" ? "my-MM" : "en-GB";
  try {
    return d.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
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
