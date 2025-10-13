import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "./data-table-column-header";

export function createColumn<TData, TValue = unknown>(
  id: string,
  header: string,
  accessorKey: string,
  options?: {
    cell?: (info: { getValue: () => TValue; row: TData }) => React.ReactNode;
    enableSorting?: boolean;
    enableHiding?: boolean;
    enableResizing?: boolean;
    size?: number;
    minSize?: number;
    maxSize?: number;
  }
): ColumnDef<TData, TValue> {
  return {
    id,
    accessorKey,
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title={header}
        enableSorting={options?.enableSorting ?? true}
        enableHiding={options?.enableHiding ?? true}
      />
    ),
    cell: options?.cell
      ? ({ getValue, row }) => options.cell!({ getValue, row: row.original })
      : ({ getValue }) => {
          const value = getValue();
          return value !== null && value !== undefined ? String(value) : "-";
        },
    enableSorting: options?.enableSorting ?? true,
    enableHiding: options?.enableHiding ?? true,
    enableResizing: options?.enableResizing ?? true,
    size: options?.size ?? 150,
    minSize: options?.minSize ?? 50,
    maxSize: options?.maxSize ?? 500,
  };
}

export function createCustomColumn<TData, TValue = unknown>(
  config: ColumnDef<TData, TValue>
): ColumnDef<TData, TValue> {
  return config;
}

export function createActionsColumn<TData>(
  cell: (row: TData) => React.ReactNode,
  id: string = "actions",
  options?: {
    size?: number;
    minSize?: number;
    maxSize?: number;
  }
): ColumnDef<TData> {
  return {
    id,
    header: () => <div className="text-right">Actions</div>,
    cell: ({ row }) => <div className="text-right">{cell(row.original)}</div>,
    enableSorting: false,
    enableHiding: false,
    enableResizing: options ? true : false,
    size: options?.size ?? 100,
    minSize: options?.minSize ?? 50,
    maxSize: options?.maxSize ?? 200,
  };
}

export function createSelectionColumn<TData>(): ColumnDef<TData> {
  return {
    id: "select",
    header: ({ table }) => (
      <input
        type="checkbox"
        checked={table.getIsAllPageRowsSelected()}
        onChange={(e) => table.toggleAllPageRowsSelected(!!e.target.checked)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <input
        type="checkbox"
        checked={row.getIsSelected()}
        onChange={(e) => row.toggleSelected(!!e.target.checked)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
  };
}
