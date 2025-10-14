import type { ColumnWidth } from "./data-table-models";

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
            break;
    }

    return styles;
}
