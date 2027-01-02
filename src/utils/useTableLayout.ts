import { useCallback, useLayoutEffect, useState } from "react";

export type TableLayout = "full" | "medium" | "phone";

export const TABLE_FULL_MIN_WIDTH = 1100;
export const TABLE_MEDIUM_MIN_WIDTH = 700;

/** Maps a table-area width to the responsive layout required by the design. */
export function tableLayoutForWidth(width: number): TableLayout {
  if (width >= TABLE_FULL_MIN_WIDTH) return "full";
  if (width >= TABLE_MEDIUM_MIN_WIDTH) return "medium";
  return "phone";
}

/**
 * Measures an element's own width (not the viewport) with `ResizeObserver`
 * and returns the matching table layout. The sidebar is excluded naturally
 * because only the table area is measured.
 *
 * The returned `ref` is a callback ref so measurement starts when the
 * element mounts, even if the table area is rendered after a loading state.
 */
export function useTableLayout() {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  const ref = useCallback((node: HTMLDivElement | null) => setElement(node), []);

  useLayoutEffect(() => {
    if (!element) return;

    const update = (nextWidth: number) => {
      setWidth((current) => (current === nextWidth ? current : nextWidth));
    };

    update(element.getBoundingClientRect().width);

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => {
        update(element.getBoundingClientRect().width);
      });
      observer.observe(element);
      return () => observer.disconnect();
    }

    const handleResize = () => update(element.getBoundingClientRect().width);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [element]);

  return {
    ref,
    width,
    layout: width > 0 ? tableLayoutForWidth(width) : ("full" as TableLayout),
  };
}
