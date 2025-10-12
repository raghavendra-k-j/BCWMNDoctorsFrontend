import * as React from "react";
import type {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  PaginationState,
  Table as TanStackTable,
} from "@tanstack/react-table";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { cn } from "@/ui/utils/cn";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableLoading,
  TableEmpty,
} from "@/ui/components/table";
import { DataTableFooter } from "./data-table-footer";

type DataTableContextValue<TData> = {
  table: TanStackTable<TData>;
  isLoading: boolean;
  pagination?: {
    totalItems?: number;
    totalPages?: number;
    pageSizeOptions?: number[];
  };
};

const DataTableContext = React.createContext<DataTableContextValue<any> | null>(null);

export function useDataTable<TData>() {
  const context = React.useContext(DataTableContext);
  if (!context) {
    throw new Error("useDataTable must be used within a DataTable component");
  }
  return context as DataTableContextValue<TData>;
}

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  emptyMessage?: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;
  pagination?: {
    pageIndex: number;
    pageSize: number;
    totalItems?: number;
    totalPages?: number;
    onPageChange?: (pageIndex: number) => void;
    onPageSizeChange?: (pageSize: number) => void;
    pageSizeOptions?: number[];
  };
  sorting?: {
    state?: SortingState;
    onSortingChange?: (sorting: SortingState) => void;
    manualSorting?: boolean;
  };
  columnVisibility?: {
    state?: VisibilityState;
    onVisibilityChange?: (visibility: VisibilityState) => void;
  };
  enableRowSelection?: boolean;
  className?: string;
  containerClassName?: string;
  emptyComponent?: React.ReactNode;
  maxHeight?: string;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  isLoading = false,
  emptyMessage = "No results found",
  emptyDescription,
  emptyIcon,
  pagination,
  sorting,
  columnVisibility,
  enableRowSelection = false,
  className,
  containerClassName,
  emptyComponent,
  maxHeight = "calc(100vh - 300px)",
}: DataTableProps<TData, TValue>) {
  const [localSorting, setLocalSorting] = React.useState<SortingState>(
    sorting?.state || []
  );

  const [localColumnVisibility, setLocalColumnVisibility] =
    React.useState<VisibilityState>(columnVisibility?.state || {});

  const [localPagination, setLocalPagination] = React.useState<PaginationState>(
    {
      pageIndex: pagination?.pageIndex || 0,
      pageSize: pagination?.pageSize || 10,
    }
  );

  const sortingState = sorting?.state !== undefined ? sorting.state : localSorting;
  const visibilityState =
    columnVisibility?.state !== undefined
      ? columnVisibility.state
      : localColumnVisibility;
  const paginationState =
    pagination !== undefined
      ? {
          pageIndex: pagination.pageIndex,
          pageSize: pagination.pageSize,
        }
      : localPagination;

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting: sortingState,
      columnVisibility: visibilityState,
      pagination: paginationState,
    },
    onSortingChange: (updater) => {
      const newSorting =
        typeof updater === "function" ? updater(sortingState) : updater;
      if (sorting?.onSortingChange) {
        sorting.onSortingChange(newSorting);
      } else {
        setLocalSorting(newSorting);
      }
    },
    onColumnVisibilityChange: (updater) => {
      const newVisibility =
        typeof updater === "function" ? updater(visibilityState) : updater;
      if (columnVisibility?.onVisibilityChange) {
        columnVisibility.onVisibilityChange(newVisibility);
      } else {
        setLocalColumnVisibility(newVisibility);
      }
    },
    onPaginationChange: (updater) => {
      const newPagination =
        typeof updater === "function" ? updater(paginationState) : updater;
      if (pagination) {
        // Only call the callback if the value actually changed
        if (newPagination.pageIndex !== paginationState.pageIndex) {
          pagination.onPageChange?.(newPagination.pageIndex);
        }
        if (newPagination.pageSize !== paginationState.pageSize) {
          pagination.onPageSizeChange?.(newPagination.pageSize);
        }
      } else {
        setLocalPagination(newPagination);
      }
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: sorting?.manualSorting ? undefined : getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: pagination ? undefined : getPaginationRowModel(),
    manualSorting: sorting?.manualSorting,
    manualPagination: pagination !== undefined,
    pageCount: pagination?.totalPages ?? -1,
  });

  const columnCount = table.getAllColumns().length;

  const contextValue = React.useMemo<DataTableContextValue<TData>>(
    () => ({
      table,
      isLoading,
      pagination: pagination
        ? {
            totalItems: pagination.totalItems,
            totalPages: pagination.totalPages,
            pageSizeOptions: pagination.pageSizeOptions,
          }
        : undefined,
    }),
    [table, isLoading, pagination]
  );

  return (
    <DataTableContext.Provider value={contextValue}>
      <div
        className={cn(
          "flex flex-col h-full overflow-hidden rounded-lg border border-default bg-surface",
          containerClassName
        )}
      >
        <div
          className={cn("relative flex-1 w-full overflow-auto scrollbar-thin", className)}
        >
          <Table className="min-w-full">
            <TableHeader className="sticky top-0 z-10 bg-surface">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableLoading colSpan={columnCount} />
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : emptyComponent ? (
                <TableRow>
                  <TableCell colSpan={columnCount} className="h-24 text-center">
                    {emptyComponent}
                  </TableCell>
                </TableRow>
              ) : (
                <TableEmpty
                  colSpan={columnCount}
                  message={emptyMessage}
                  description={emptyDescription}
                  icon={emptyIcon}
                />
              )}
            </TableBody>
          </Table>
        </div>

        {pagination && <DataTableFooter />}
      </div>
    </DataTableContext.Provider>
  );
}

export { DataTableColumnHeader } from "./data-table-column-header";
