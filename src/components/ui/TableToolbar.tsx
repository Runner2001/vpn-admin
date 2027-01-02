import type { RefObject } from "react";
import { Filter, Search } from "lucide-react";
import { Button } from "./Button";
import { Input } from "./Input";
import { Select } from "./Select";
import { typographyClass } from "../../i18n/typography";
import { useTranslation } from "../../i18n/useTranslation";
import { useTableLayout, type TableLayout } from "../../utils/useTableLayout";
import type { FilterDefinition } from "./FilterPanel";

export interface SortOption {
  value: string;
  label: string;
}

export interface TableToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchLabel: string;
  searchPlaceholder: string;
  filters: FilterDefinition[];
  onFilterChange?: (key: string, value: string) => void;
  sortValue: string;
  sortLabel: string;
  sortOptions: SortOption[];
  onSortChange: (value: string) => void;
  onOpenFilters: () => void;
  filtersOpen?: boolean;
  activeFilterCount?: number;
  layout?: TableLayout;
  filterAnchorRef?: RefObject<HTMLSpanElement | null>;
  className?: string;
}

/**
 * Design-system Table Toolbar matching Figma `04 — Components` (`Toolbar`, 196-920).
 *
 * Full width: 320px search, inline filter selects (152px), and a 224px sort on
 * the right. Medium width: search, Filters button, and sort. Phone width:
 * search on its own row, then Filters and sort. The toolbar contains no
 * customer count. Filter options are rendered from configuration.
 */
export function TableToolbar({
  search,
  onSearchChange,
  searchLabel,
  searchPlaceholder,
  filters,
  onFilterChange,
  sortValue,
  sortLabel,
  sortOptions,
  onSortChange,
  onOpenFilters,
  filtersOpen = false,
  activeFilterCount = 0,
  layout,
  filterAnchorRef,
  className = "",
}: TableToolbarProps) {
  const { t, language } = useTranslation();
  const { ref, layout: measuredLayout } = useTableLayout();
  const resolvedLayout = layout ?? measuredLayout;
  const compact = resolvedLayout === "phone";
  const inlineFilters = filters.filter((filter) => filter.inline === true);
  const filtersLabel = t("common.filters");

  const activeBadge = activeFilterCount > 0 ? (
    <span
      aria-hidden="true"
      className={[
        "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-ds-full px-ds-1",
        "bg-[var(--color-action-primary-default)] text-[var(--color-action-primary-foreground)]",
        typographyClass(language, "caption"),
      ].join(" ")}
    >
      {activeFilterCount}
    </span>
  ) : null;

  const filtersButton = (
    <Button
      variant="secondary"
      size="md"
      leadingIcon={<Filter size={16} />}
      onClick={onOpenFilters}
      aria-haspopup="dialog"
      aria-expanded={filtersOpen}
      aria-label={
        activeFilterCount > 0
          ? t("customers.filtersActive", { count: activeFilterCount })
          : filtersLabel
      }
    >
      <span className="inline-flex items-center gap-ds-1">
        {filtersLabel}
        {activeBadge}
      </span>
    </Button>
  );

  const searchField = (
    <div className="relative min-w-0 w-full">
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-[var(--color-text-secondary)]"
      />
      <Input
        type="text"
        size="md"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={searchPlaceholder}
        aria-label={searchLabel}
        className="pl-9"
        containerClassName="w-full"
      />
    </div>
  );

  const sortSelect = (
    <Select
      aria-label={sortLabel}
      size="md"
      value={sortValue}
      onChange={(event) => onSortChange(event.target.value)}
      containerClassName={compact ? "min-w-0 flex-1" : "w-[224px] shrink-0"}
    >
      {sortOptions.map((option) => (
        <option key={option.value} value={option.value}>
          {compact ? option.label : `${t("common.sort")}: ${option.label}`}
        </option>
      ))}
    </Select>
  );

  const anchor = (
    <span ref={filterAnchorRef} className="inline-flex shrink-0">
      {filtersButton}
    </span>
  );

  return (
    <div
      ref={ref}
      className={[
        "min-w-0 border-b-ds-1 border-[var(--color-border-default)] bg-[var(--color-background-surface)] px-ds-4 py-ds-3",
        compact ? "flex flex-col gap-ds-3" : "flex items-center gap-ds-3",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {compact ? (
        <>
          {searchField}
          <div className="flex min-w-0 items-center gap-ds-3">
            {anchor}
            {sortSelect}
          </div>
        </>
      ) : resolvedLayout === "medium" ? (
        <>
          <div className="min-w-0 flex-1">{searchField}</div>
          {anchor}
          {sortSelect}
        </>
      ) : (
        <>
          <div className="w-[320px] shrink-0">{searchField}</div>
          {inlineFilters.map((filter) => (
            <Select
              key={filter.key}
              aria-label={filter.label}
              size="md"
              value={filter.value}
              onChange={(event) => onFilterChange?.(filter.key, event.target.value)}
              containerClassName="w-[152px] shrink-0"
            >
              <option value="">{filter.allLabel}</option>
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          ))}
          <div className="min-w-0 flex-1" />
          {sortSelect}
        </>
      )}
    </div>
  );
}

export default TableToolbar;
