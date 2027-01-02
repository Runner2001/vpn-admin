import type React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { typographyClass } from "../../i18n/typography";
import { useTranslation } from "../../i18n/useTranslation";
import { useTableLayout, type TableLayout } from "../../utils/useTableLayout";

export interface PaginationSummary {
  from: number;
  to: number;
  total: number;
  page: number;
  totalPages: number;
}

export interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  layout?: TableLayout;
  renderSummary?: (summary: PaginationSummary) => React.ReactNode;
  pageNumberLabel?: (page: number) => string;
  className?: string;
}

type PageToken = number | "ellipsis-start" | "ellipsis-end";

function visiblePageTokens(current: number, total: number): PageToken[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, "ellipsis-end", total];
  }
  if (current >= total - 3) {
    return [1, "ellipsis-start", total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, "ellipsis-start", current - 1, current, current + 1, "ellipsis-end", total];
}

/**
 * Design-system Pagination matching Figma `04 — Components` (`Pagination`, 202-1434).
 *
 * Full and medium table widths show the count on the left and page numbers on
 * the right. Phone widths stack the count above Previous, "Page X of Y", and
 * Next. Returns nothing when there are no items. Page numbers are clamped so
 * a delete that empties the last page never leaves an invalid current page.
 */
export function Pagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  layout,
  renderSummary,
  pageNumberLabel,
  className = "",
}: PaginationProps) {
  const { t, language } = useTranslation();
  const { ref, layout: measuredLayout } = useTableLayout();
  const resolvedLayout = layout ?? measuredLayout;

  if (totalItems <= 0) return null;

  const safePageSize = Math.max(1, Math.floor(pageSize) || 1);
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const currentPage = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  const from = (currentPage - 1) * safePageSize + 1;
  const to = Math.min(totalItems, currentPage * safePageSize);
  const compact = resolvedLayout === "phone";
  const controlSize = resolvedLayout === "full" ? "sm" : "md";
  const bodySmall = typographyClass(language, "bodySmall");
  const summary = renderSummary
    ? renderSummary({ from, to, total: totalItems, page: currentPage, totalPages })
    : t("common.showing", { from, to, total: totalItems });

  const previousButton = (
    <IconButton
      variant="secondary"
      size={controlSize}
      icon={<ChevronLeft />}
      aria-label={t("common.previous")}
      disabled={currentPage <= 1}
      onClick={() => onPageChange(currentPage - 1)}
    />
  );

  const nextButton = (
    <IconButton
      variant="secondary"
      size={controlSize}
      icon={<ChevronRight />}
      aria-label={t("common.next")}
      disabled={currentPage >= totalPages}
      onClick={() => onPageChange(currentPage + 1)}
    />
  );

  const pageNumbers = visiblePageTokens(currentPage, totalPages).map((token) => {
    if (typeof token !== "number") {
      return (
        <span
          key={token}
          aria-hidden="true"
          className={["px-ds-1 text-[var(--color-text-secondary)]", bodySmall].join(" ")}
        >
          …
        </span>
      );
    }
    const isCurrent = token === currentPage;
    return (
      <Button
        key={token}
        variant={isCurrent ? "primary" : "tertiary"}
        size={controlSize}
        aria-label={pageNumberLabel ? pageNumberLabel(token) : t("common.pageNumber", { page: token })}
        aria-current={isCurrent ? "page" : undefined}
        onClick={() => {
          if (!isCurrent) onPageChange(token);
        }}
      >
        {token}
      </Button>
    );
  });

  return (
    <div
      ref={ref}
      className={[
        "min-w-0 border-t-ds-1 border-[var(--color-border-default)] bg-[var(--color-background-surface)] px-ds-4 py-ds-3",
        compact ? "flex flex-col items-center gap-ds-2" : "flex items-center justify-between gap-ds-2",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <p className={[bodySmall, "text-[var(--color-text-secondary)]"].join(" ")}>{summary}</p>
      {compact ? (
        <div className="flex items-center gap-ds-3">
          {previousButton}
          <span className={[bodySmall, "text-[var(--color-text-primary)]"].join(" ")}>
            {t("common.page", { page: currentPage, total: totalPages })}
          </span>
          {nextButton}
        </div>
      ) : (
        <div className="flex items-center gap-ds-1">
          {previousButton}
          {pageNumbers}
          {nextButton}
        </div>
      )}
    </div>
  );
}

export default Pagination;
