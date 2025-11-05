import { useRef } from "react";
import { DataTableContext, useDataTableContext } from "./data-table-context";
import type { ColumnDef, RowClickCallback } from "./data-table-models";
import { DataTableStore } from "./data-table-store";
import { Observer } from "mobx-react-lite";
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
} from "../../../../ui/components/table/table";
import { getColumnWidthStyles, getStickyColumnStyles, getStickyHeaderStyles } from "./data-table-utils";
import { cn } from "../../../../ui/utils/cn";

export interface DataTableProps<T> {
    columns: ColumnDef<T>[];
    isInit: () => boolean;
    isLoading: () => boolean;
    isError: () => boolean;
    isLoaded: () => boolean;
    getError: () => Error;
    getData: () => T[];
    errorRenderFn: (error: Error) => React.ReactNode;
    loadingRenderFn?: () => React.ReactNode;
    emptyRenderFn: () => React.ReactNode;
    onRowClick?: RowClickCallback<T>;
    striped?: boolean;
    nullValueRenderer?: () => React.ReactNode;
}

export function DataTable<T = any>(props: DataTableProps<T>) {
    const storeRef = useRef<DataTableStore<T> | null>(null);
    if (!storeRef.current) {
        storeRef.current = new DataTableStore<T>({ ...props });
    }
    const store = storeRef.current;
    return (
        <DataTableContext.Provider value={store}>
            <DataTableInner />
        </DataTableContext.Provider>
    );
}


function DataTableInner<T = any>() {
    const store = useDataTableContext<T>();
    return (
        <div className="min-h-0 overflow-auto flex-1">
            <Table>
                <TableHeader className="sticky top-0 bg-(--table-header-bg) text-(--table-header-text-default) z-30 shadow-xs">
                    <TableRow>
                        {store.visibleColumns.map((col, index) => {
                            const widthStyles = getColumnWidthStyles(col.width);
                            const stickyStyles = getStickyHeaderStyles(col, store.visibleColumns, index);
                            return (
                                <TableHead
                                    key={col.id}
                                    className="text-(--table-header-text-default)"
                                    style={{ ...widthStyles, ...stickyStyles }}
                                >
                                    {col.headerRenderFn()}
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

function DataTableSpanRow({ colSpan, children }: { colSpan: number; children: React.ReactNode }) {
    return (
        <TableRow>
            <TableCell colSpan={colSpan}>
                {children}
            </TableCell>
        </TableRow>
    );
}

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
                            store.onRowClick ? "cursor-pointer" : "",
                            store.striped ? "even:bg-neutral-100/50" : ""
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
                                if (store.striped && !isEvenRow) {
                                    // Even row - use slightly gray background with FULL OPACITY
                                    combinedStyles.backgroundColor = '#f3f4f6'; // gray-100 with full opacity
                                } else {
                                    // Odd row - white background
                                    combinedStyles.backgroundColor = '#ffffff';
                                }
                                // Ensure background is not transparent
                                combinedStyles.backgroundClip = 'padding-box';
                            }
                            
                            return (
                                <TableCell
                                    key={col.id}
                                    style={combinedStyles}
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