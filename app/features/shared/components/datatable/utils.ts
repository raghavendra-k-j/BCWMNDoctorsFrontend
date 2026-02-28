import type { ColumnDef, ColumnWidth } from "./models";

/**
 * Converts a ColumnWidth configuration to CSS style properties
 */
export function getColumnWidthStyles(width?: ColumnWidth): React.CSSProperties {
    if (!width) {
        return {};
    }

    const styles: React.CSSProperties = {};

    switch (width.kind) {
        case "fixed":
            styles.width = `${width.value}px`;
            if (width.min !== undefined) {
                styles.minWidth = `${width.min}px`;
            }
            if (width.max !== undefined) {
                styles.maxWidth = `${width.max}px`;
            }
            break;

        case "flex":
            styles.flex = `${width.weight || 1} 1 0%`;
            if (width.min !== undefined) {
                styles.minWidth = `${width.min}px`;
            }
            if (width.max !== undefined) {
                styles.maxWidth = `${width.max}px`;
            }
            break;

        case "auto":
            styles.width = "auto";
            if (width.min !== undefined) {
                styles.minWidth = `${width.min}px`;
            }
            if (width.max !== undefined) {
                styles.maxWidth = `${width.max}px`;
            }
            if (width.whitespace !== undefined) {
                styles.whiteSpace = width.whitespace;
                styles.overflow = "hidden";
                styles.textOverflow = "ellipsis";
            }
            break;
    }
    return styles;
}

/**
 * Calculates the offset position for sticky columns
 */
export function calculateStickyOffset<T>(
    columns: ColumnDef<T>[],
    currentIndex: number,
    position: "left" | "right"
): number {
    let offset = 0;
    if (position === "left") {
        // Calculate offset for left sticky columns
        for (let i = 0; i < currentIndex; i++) {
            const col = columns[i];
            if (col.sticky === "left") {
                offset += getColumnWidth(col.width);
            }
        }
    } else {
        // Calculate offset for right sticky columns
        for (let i = columns.length - 1; i > currentIndex; i--) {
            const col = columns[i];
            if (col.sticky === "right") {
                offset += getColumnWidth(col.width);
            }
        }
    }
    return offset;
}

/**
 * Gets the width of a column in pixels (estimated for non-fixed widths)
 */
function getColumnWidth(width?: ColumnWidth): number {
    if (!width) {
        return 150; // default estimated width
    }

    switch (width.kind) {
        case "fixed":
            return width.value;
        case "flex":
        case "auto":
            return width.min || 150; // use min width or default
        default:
            return 150;
    }
}

/**
 * Gets sticky column styles for header cells
 */
export function getStickyHeaderStyles<T>(
    column: ColumnDef<T>,
    columns: ColumnDef<T>[],
    currentIndex: number
): React.CSSProperties {
    if (!column.sticky) {
        return {};
    }

    const offset = calculateStickyOffset(columns, currentIndex, column.sticky);

    return {
        position: "sticky",
        [column.sticky]: `${offset}px`,
        zIndex: 40, // Highest z-index for sticky header cells (above header row z-30)
        backgroundColor: "#e5e7eb", // gray-200 (table-header-bg) with FULL OPACITY - no transparency
        backgroundClip: "padding-box", // Ensure background stays within padding
        boxShadow: column.sticky === "left"
            ? "2px 0 4px -2px rgba(0, 0, 0, 0.1)"
            : "-2px 0 4px -2px rgba(0, 0, 0, 0.1)",
    };
}

/**
 * Gets sticky column styles for body cells
 */
export function getStickyColumnStyles<T>(
    column: ColumnDef<T>,
    columns: ColumnDef<T>[],
    currentIndex: number
): React.CSSProperties {
    if (!column.sticky) {
        return {};
    }

    const offset = calculateStickyOffset(columns, currentIndex, column.sticky);

    return {
        position: "sticky",
        [column.sticky]: `${offset}px`,
        zIndex: 20,
        backgroundClip: "padding-box", // Ensure background stays within padding
        boxShadow: column.sticky === "left"
            ? "2px 0 4px -2px rgba(0, 0, 0, 0.1)"
            : "-2px 0 4px -2px rgba(0, 0, 0, 0.1)",
    };
}
