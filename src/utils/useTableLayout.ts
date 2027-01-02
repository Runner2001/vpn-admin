import { useLayoutEffect, useRef, useState } from "react";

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
 */
export function useTableLayout() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const update = (nextWidth: number) => {
      setWidth((current) => (current === nextWidth ? current : nextWidth));
    };

    update(element.getBoundingClientRect().width);

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) update(entry.contentRect.width);
      });
      observer.observe(element);
      return () => observer.disconnect();
    }

    const handleResize = () => update(element.getBoundingClientRect().width);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return {
    ref,
    width,
    layout: width > 0 ? tableLayoutForWidth(width) : ("full" as TableLayout),
  };
}
