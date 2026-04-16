import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "../../../../ui/components/table/table";
import { cn } from "../../../../ui/utils/cn";
import type { ColumnDef, RowClickCallback } from "./models";
import { DataTableContext, DataTableStore, useDataTableContext } from "./store";
import { getColumnWidthStyles, getStickyColumnStyles, getStickyHeaderStyles } from "./utils";

//Code Review: COMPLETED
export interface DataTableProps<T> {
    columns: ColumnDef<T>[];
    isInit: () => boolean;
    isLoading: () => boolean;
    isError: () => boolean;
    isLoaded: () => boolean;
    getError: () => Error;
    getData: () => T[];
    errorRenderFn: (error: Error) => React.ReactNode;
    emptyRenderFn: () => React.ReactNode;
    loadingRenderFn?: () => React.ReactNode;
    onRowClick?: RowClickCallback<T>;
    nullValueRenderer?: () => React.ReactNode;
}

//Code Review: COMPLETED
export function DataTable<T = any>(props: DataTableProps<T>) {
    const storeRef = useRef<DataTableStore<T> | null>(null);
    if (!storeRef.current) {
        storeRef.current = new DataTableStore<T>({ ...props });
    }

    storeRef.current.syncProps({ ...props });

    return (
        <DataTableContext.Provider value={storeRef.current}>
            <DataTableInner />
        </DataTableContext.Provider>
    );
}

//Code Review: COMPLETED
function DataTableInner<T = any>() {
    const store = useDataTableContext<T>();
    return (
        <div className="min-h-0 overflow-auto flex-1">
            <Table>
                {/* Header */}
                <TableHeader className="sticky top-0 bg-(--table-header-bg) text-(--table-header-text-default) z-30 shadow-xs [font-weight:var(--table-header-font-weight)] [text-transform:var(--table-header-case)]">
                    <TableRow>
                        {store.visibleColumns.map((col, index) => {
                            const widthStyles = getColumnWidthStyles(col.width);
                            const stickyStyles = getStickyHeaderStyles(col, store.visibleColumns, index);
                            const trailing = typeof col.headerTrailing === 'function' ? col.headerTrailing() : col.headerTrailing;
                            return (
                                <TableHead
                                    key={col.id}
                                    className="text-(--table-header-text-default)"
                                    style={{ ...widthStyles, ...stickyStyles }}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="min-w-0 truncate">{col.headerRenderFn()}</span>
                                        <span className="shrink-0">{trailing}</span>
                                    </div>
                                </TableHead>
                            );
                        })}
                    </TableRow>
                </TableHeader>

                <Observer>
                    {() => {
                        if (store.isLoaded()) {
                            if (store.getData().length === 0) {
                                return (
                                    <TableBody>
                                        <DataTableSpanRow colSpan={store.visibleColCount}>
                                            {store.emptyRenderFn()}
                                        </DataTableSpanRow>
                                    </TableBody>
                                );
                            }
                            return <MainTableBody<T> />;
                        }
                        if (store.isInit()) {
                            return (
                                <TableBody>
                                    <DataTableSpanRow colSpan={store.visibleColCount}>
                                        {store.loadingRenderFn()}
                                    </DataTableSpanRow>
                                </TableBody>
                            );
                        } else if (store.isLoading()) {
                            return (
                                <TableBody>
                                    <DataTableSpanRow colSpan={store.visibleColCount}>
                                        {store.loadingRenderFn()}
                                    </DataTableSpanRow>
                                </TableBody>
                            );
                        } else if (store.isError()) {
                            return (
                                <TableBody>
                                    <DataTableSpanRow colSpan={store.visibleColCount}>
                                        {store.errorRenderFn(store.getError())}
                                    </DataTableSpanRow>
                                </TableBody>
                            );
                        }
                        return null;
                    }}
                </Observer>
            </Table>
        </div>
    );
}

//Code Review: COMPLETED
function DataTableSpanRow({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
    return (
        <TableRow className="hover:bg-transparent">
            <TableCell colSpan={colSpan} className="text-sm">
                {children}
            </TableCell>
        </TableRow>
    );
}

//Code Review: COMPLETED
function MainTableBody<T = any>() {
    const store = useDataTableContext<T>();
    return (
        <TableBody>
            {store.getData().map((row, rowIndex) => {
                const isEvenRow = rowIndex % 2 === 0;

                return (
                    <TableRow
                        key={rowIndex}
                        onClick={() => store.onRowClick?.(row, rowIndex)}
                        className={cn(
                            "hover:bg-(--table-row-hover-bg)",
                            store.onRowClick ? "cursor-pointer" : "",
                        )}
                    >
                        {store.visibleColumns.map((col, colIndex) => {
                            const widthStyles = getColumnWidthStyles(col.width);
                            const stickyStyles = getStickyColumnStyles(col, store.visibleColumns, colIndex);

                            // Build combined styles with background for sticky cells
                            const combinedStyles: React.CSSProperties = {
                                ...widthStyles,
                                ...stickyStyles,
                            };

                            // Add alignment if specified
                            if (col.align) {
                                combinedStyles.textAlign = col.align;
                            }
                            // Add SOLID background for sticky cells to prevent text overlap
                            if (col.sticky) {
                                combinedStyles.backgroundColor = 'var(--color-surface)';
                                combinedStyles.backgroundClip = 'padding-box';
                            }
                            return (
                                <TableCell
                                    key={col.id}
                                    style={combinedStyles}
                                    className="text-sm"
                                >
                                    {col.cellRenderFn(row) ?? store.nullValueRenderer()}
                                </TableCell>
                            );
                        })}
                    </TableRow>
                );
            })}
        </TableBody>
    );
}
