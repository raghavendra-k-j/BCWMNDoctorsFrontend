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
    cellRenderFn: (row: T) => React.ReactNode;
    width?: ColumnWidth;
    hidden?: boolean;
    sticky?: StickyPosition;
    align?: TableCellAlignment;
}