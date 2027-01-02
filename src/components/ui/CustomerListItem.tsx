import type React from "react";
import { StatusBadge } from "./StatusBadge";
import { typographyClass } from "../../i18n/typography";
import { useTranslation } from "../../i18n/useTranslation";

export interface CustomerListItemProps {
  name: string;
  planName?: string | null;
  serverName?: string | null;
  usedGb?: number | null;
  limitGb?: number | null;
  expiresAt?: string | null;
  detailContent?: React.ReactNode;
  status: string;
  /** Action control rendered at the top-right of the item (for example, the more menu). */
  action?: React.ReactNode;
  className?: string;
}

function getInitials(name: string): string {
  const cleaned = name.trim().replace(/\s+/g, " ");
  if (!cleaned) return "?";
  const words = cleaned.split(" ").filter(Boolean);
  if (words.length >= 2) {
    return `${Array.from(words[0])[0] ?? ""}${Array.from(words[1])[0] ?? ""}`.toUpperCase();
  }
  return Array.from(cleaned).slice(0, 2).join("").toUpperCase();
}

/**
 * Compact stacked customer row matching Figma `04 — Components` (`List Item`, 196-834).
 * Used below 700px table width: avatar initials, name, plan/server, usage/expiry,
 * status badge, and an optional action slot.
 */
export function CustomerListItem({
  name,
  planName,
  serverName,
  usedGb,
  limitGb,
  expiresAt,
  detailContent,
  status,
  action,
  className = "",
}: CustomerListItemProps) {
  const { language, t, formatDate } = useTranslation();
  const bodySmall = typographyClass(language, "bodySmall");
  const caption = typographyClass(language, "caption");
  const initials = getInitials(name);

  const planAndServer =
    [planName?.trim(), serverName?.trim()].filter(Boolean).join(" · ") || t("common.dash");

  let usageText: string | null = null;
  if (usedGb != null && limitGb != null) {
    usageText = `${usedGb} / ${limitGb} GB`;
  } else if (usedGb != null) {
    usageText = t("shared.usedGBUnlimited", { used: usedGb });
  } else if (limitGb != null) {
    usageText = t("shared.limitGB", { limit: limitGb });
  }

  const expiryText = expiresAt?.trim()
    ? t("customers.expiresOn", { date: formatDate(expiresAt) })
    : null;
  const usageAndExpiry =
    [usageText, expiryText].filter(Boolean).join(" · ") || t("common.dash");

  return (
    <div className={["flex min-w-0 items-start gap-ds-3 py-ds-3 pl-ds-4 pr-ds-3", className].join(" ")}>
      <span
        aria-hidden="true"
        className={[
          "inline-flex h-[var(--size-icon-md)] w-[var(--size-icon-md)] shrink-0 items-center justify-center rounded-ds-full",
          "bg-[var(--color-action-primary-surface)] text-[var(--color-action-primary-hover)]",
          caption,
          "font-ds-semibold",
        ].join(" ")}
      >
        {initials}
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-ds-1">
        <div className="flex min-w-0 items-center gap-ds-2">
          <p
            className={[
              bodySmall,
              "min-w-0 flex-1 truncate font-ds-semibold text-[var(--color-text-primary)]",
            ].join(" ")}
          >
            {name}
          </p>
          <StatusBadge status={status} />
        </div>
        <p className={[bodySmall, "truncate text-[var(--color-text-secondary)]"].join(" ")}>
          {planAndServer}
        </p>
        {detailContent ? (
          <div className={["flex min-w-0 flex-col gap-ds-1", bodySmall, "text-[var(--color-text-secondary)]"].join(" ")}>
            {detailContent}
          </div>
        ) : (
          <p className={[bodySmall, "truncate text-[var(--color-text-secondary)]"].join(" ")}>
            {usageAndExpiry}
          </p>
        )}
      </div>

      {action ? <div className="-mr-ds-1 -mt-ds-1 shrink-0">{action}</div> : null}
    </div>
  );
}

export default CustomerListItem;
