import type React from "react";
import { useTranslation } from "../../i18n/useTranslation";
import { typographyClass } from "../../i18n/typography";
import { useTableLayout, type TableLayout } from "../../utils/useTableLayout";

export interface TableColumn<T = unknown> {
  key: string;
  header: React.ReactNode;
  render: (row: T) => React.ReactNode;
  /** CSS width applied to the column header (for example, `"96px"`). */
  width?: string;
  align?: "left" | "center" | "right";
  headerClassName?: string;
  cellClassName?: string;
}

export interface TableProps<T = unknown> {
  /** Legacy string columns API. Use with `rows`; preserved for existing pages. */
  columns?: string[];
  /** Legacy row cells API. Use with `columns`; preserved for existing pages. */
  rows?: React.ReactNode[][];
  emptyText?: string;

  /** Structured data for the responsive table API. */
  data?: readonly T[];
  /** Columns used at full table width (1100px and above). */
  fullColumns?: TableColumn<T>[];
  /** Columns used at medium table width (700–1099px); falls back to `fullColumns`. */
  mediumColumns?: TableColumn<T>[];
  /** Stacked-list renderer used below 700px table width. */
  renderCompactItem?: (row: T) => React.ReactNode;
  rowKey?: (row: T, index: number) => React.Key;
  /** Custom empty content, or a string when no rows match. */
  emptyState?: React.ReactNode;
  caption?: string;
  /** Overrides the measured table-area layout when supplied. */
  layout?: TableLayout;
  className?: string;
}

/**
 * Reusable data table.
 *
 * The legacy `columns` + `rows` API keeps the original horizontally scrollable
 * markup for existing pages. The responsive API accepts `data` with column
 * definitions for full/medium widths and a stacked list renderer below 700px,
 * selected from the measured width of the table area (not the viewport).
 */
export function Table<T = unknown>({
  columns,
  rows,
  emptyText,
  data,
  fullColumns,
  mediumColumns,
  renderCompactItem,
  rowKey,
  emptyState,
  caption,
  layout,
  className = "",
}: TableProps<T>) {
  const { t, language } = useTranslation();
  const { ref, layout: measuredLayout } = useTableLayout();

  if (fullColumns === undefined) {
    const legacyColumns = columns ?? [];
    const legacyRows = rows ?? [];
    const resolvedEmptyText = emptyText ?? t("common.noRecords");

    return (
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              {legacyColumns.map((column) => (
                <th key={column} className="px-5 py-4 whitespace-nowrap">
                  {column}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {legacyRows.length === 0 ? (
              <tr>
                <td colSpan={legacyColumns.length} className="text-center py-8 text-gray-400">
                  {resolvedEmptyText}
                </td>
              </tr>
            ) : (
              legacyRows.map((cells, idx) => (
                <tr key={idx} className="border-t hover:bg-gray-50">
                  {cells.map((cell, cIdx) => (
                    <td key={cIdx} className="px-5 py-4 whitespace-nowrap">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  }

  const resolvedLayout = layout ?? measuredLayout;
  const items = data ?? [];
  const stacked = resolvedLayout === "phone" && renderCompactItem !== undefined;
  const resolvedColumns =
    resolvedLayout === "medium" && mediumColumns ? mediumColumns : fullColumns;
  const resolvedEmpty = emptyState ?? emptyText ?? t("common.noRecords");
  const bodySmall = typographyClass(language, "bodySmall");
  const twoLine = resolvedLayout === "medium";

  return (
    <div ref={ref} className={["min-w-0 w-full", className].filter(Boolean).join(" ")}>
      {stacked ? (
        items.length === 0 ? (
          <div
            className={[
              "px-ds-4 py-ds-8 text-center text-[var(--color-text-subtle)]",
              bodySmall,
            ].join(" ")}
          >
            {resolvedEmpty}
          </div>
        ) : (
          <div role="list" className="min-w-0">
            {items.map((row, index) => (
              <div
                role="listitem"
                key={rowKey ? rowKey(row, index) : index}
                className="border-b-ds-1 border-[var(--color-border-default)] last:border-b-0"
              >
                {renderCompactItem?.(row)}
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="w-full min-w-0 overflow-hidden">
          <table className="w-full table-fixed border-collapse text-left">
            {caption ? <caption className="sr-only">{caption}</caption> : null}
            <thead className="bg-[var(--color-background-surface-muted)]">
              <tr>
                {resolvedColumns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    style={column.width ? { width: column.width } : undefined}
                    className={[
                      "h-ds-10 whitespace-nowrap border-b-ds-1 border-[var(--color-border-default)] px-ds-3 align-middle",
                      bodySmall,
                      "font-ds-medium text-[var(--color-text-secondary)]",
                      column.align === "right"
                        ? "text-right"
                        : column.align === "center"
                          ? "text-center"
                          : "text-left",
                      column.headerClassName,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={resolvedColumns.length}
                    className={[
                      "px-ds-4 py-ds-8 text-center text-[var(--color-text-subtle)]",
                      bodySmall,
                    ].join(" ")}
                  >
                    {resolvedEmpty}
                  </td>
                </tr>
              ) : (
                items.map((row, index) => (
                  <tr
                    key={rowKey ? rowKey(row, index) : index}
                    className={[
                      "border-b-ds-1 border-[var(--color-border-default)] align-middle last:border-b-0",
                      twoLine ? "h-ds-16" : "h-ds-14",
                    ].join(" ")}
                  >
                    {resolvedColumns.map((column) => (
                      <td
                        key={column.key}
                        className={[
                          "whitespace-nowrap px-ds-3 align-middle",
                          bodySmall,
                          "text-[var(--color-text-primary)]",
                          column.align === "right"
                            ? "text-right"
                            : column.align === "center"
                              ? "text-center"
                              : "text-left",
                          column.cellClassName,
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        {column.render(row)}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Table;
