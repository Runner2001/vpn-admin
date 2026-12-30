import { useTranslation } from "../../i18n/useTranslation";

/**
 * Displays data usage ("12.5 / 100 GB  87.5 GB left") with a threshold progress bar.
 * Colors: red >= 90%, amber >= 70%, blue < 70%.
 */
export function UsageCell({
  used,
  limit,
  remaining,
}: {
  used?: number | null;
  limit?: number | null;
  remaining?: number | null;
}) {
  const { t } = useTranslation();

  if (used == null) {
    return limit != null ? (
      <span className="text-gray-600">{t("shared.limitGB", { limit })}</span>
    ) : (
      <span className="text-gray-400">—</span>
    );
  }

  if (limit == null) {
    return (
      <span>
        {t("shared.usedGBUnlimited", { used })}
      </span>
    );
  }

  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const bar = pct >= 90 ? "bg-red-500" : pct >= 70 ? "bg-amber-500" : "bg-blue-500";

  return (
    <div className="min-w-[160px]">
      <div className="flex justify-between gap-3 text-xs mb-1">
        <span>
          {used} / {limit} GB
        </span>
        <span className="text-gray-500">{t("shared.gbLeft", { remaining: remaining ?? 0 })}</span>
      </div>
      <div className="h-1.5 bg-gray-100 rounded-full">
        <div className={`h-1.5 rounded-full ${bar}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
