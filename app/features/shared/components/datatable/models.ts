import type { DateRange } from "@/core/types/date-range";

export type ColumnId = string;
export type RowKey = string | number;

export type FixedColumnWidth = { kind: "fixed"; value: number; min?: number; max?: number };
export type FlexColumnWidth = { kind: "flex"; weight?: number; min?: number; max?: number };
export type AutoColumnWidth = { kind: "auto"; min?: number; max?: number, whitespace?: "normal" | "nowrap" | "pre" | "pre-wrap" | "pre-line" };

export type ColumnWidth = FixedColumnWidth | FlexColumnWidth | AutoColumnWidth;

export type RowClickCallback<T = any> = (row: T, index: number) => void;

export type StickyPosition = "left" | "right";

export type TableCellAlignment = "left" | "center" | "right";

export interface ColumnDef<T = any> {
    id: ColumnId;
    headerRenderFn: () => React.ReactNode;
    headerTrailing?: React.ReactNode | (() => React.ReactNode);
    cellRenderFn: (row: T) => React.ReactNode;
    width?: ColumnWidth;
    hidden?: boolean;
    sticky?: StickyPosition;
    align?: TableCellAlignment;
}

export interface DateRangeSelectorSuggestion {
    label: string;
    range: DateRange | null;
}

export enum DateRangeSortValue {
    ASC = "ASC",
    DESC = "DESC",
    NONE = "NONE",
}

// Note: MultiSelectFilterOption is now defined in multi-select-filter.tsx
// to avoid circular dependencies and keep the type co-located with its usage