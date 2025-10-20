export type ColumnId = string;
export type RowKey = string | number;

export type FixedColumnWidth = { kind: "fixed"; value: number; min?: number; max?: number };
export type FlexColumnWidth = { kind: "flex"; weight?: number; min?: number; max?: number };
export type AutoColumnWidth = { kind: "auto"; min?: number; max?: number };

export type ColumnWidth = FixedColumnWidth | FlexColumnWidth | AutoColumnWidth;

<<<<<<< HEAD
export type RowClickCallback<T = any> = (row: T, index: number) => void;

=======
>>>>>>> feature/forgot-and-change-password

export interface ColumnDef<T = any> {
    id: ColumnId;
    headerRenderFn: () => React.ReactNode;
    cellRenderFn: (row: T) => React.ReactNode;
    width?: ColumnWidth;
    hidden?: boolean;
}