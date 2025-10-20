import { useRef } from "react";
import { DataTableContext, useDataTableContext } from "./data-table-context";
<<<<<<< HEAD
import type { ColumnDef, RowClickCallback } from "./data-table-models";
=======
import type { ColumnDef } from "./data-table-models";
>>>>>>> feature/forgot-and-change-password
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
import { getColumnWidthStyles } from "./data-table-utils";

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
<<<<<<< HEAD
    onRowClick?: RowClickCallback<T>;
=======
>>>>>>> feature/forgot-and-change-password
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
                <TableHeader className="sticky top-0 bg-[var(--table-header-bg)] text-[var(--table-header-text-default)] z-10 shadow-xs">
                    <TableRow>
                        {store.visibleColumns.map((col) => (
                            <TableHead
                                key={col.id}
                                className="text-[var(--table-header-text-default)]"
                                style={getColumnWidthStyles(col.width)}
                            >
                                {col.headerRenderFn()}
                            </TableHead>
                        ))}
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
            {store.getData().map((row, rowIndex) => (
<<<<<<< HEAD
                <TableRow
                    key={rowIndex}
                    onClick={() => store.onRowClick?.(row, rowIndex)}
                    className={store.onRowClick ? "cursor-pointer hover:bg-muted/50" : ""}
                >
=======
                <TableRow key={rowIndex}>
>>>>>>> feature/forgot-and-change-password
                    {store.visibleColumns.map((col) => (
                        <TableCell
                            key={col.id}
                            style={getColumnWidthStyles(col.width)}
                        >
                            {col.cellRenderFn(row)}
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </TableBody>
    );
}