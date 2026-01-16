import * as React from "react";
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
} from "@/ui/components/table/table";
import { cn } from "@/ui/utils/cn";

export interface ReadViewTableColumn<T = any> {
    id: string;
    header: string;
    width?: string;
    align?: "left" | "center" | "right";
    cellRender: (row: T, index: number) => React.ReactNode;
}

export interface ReadViewTableProps<T> {
    columns: ReadViewTableColumn<T>[];
    data: T[];
    emptyText?: string;
    className?: string;
}

export function ReadViewTable<T = any>({
    columns,
    data,
    emptyText = "No entries",
    className,
}: ReadViewTableProps<T>) {
    return (
        <div className={cn("w-full overflow-hidden", className)}>
            <Table className="border-collapse border-spacing-0">
                <TableHeader>
                    <TableRow>
                        {columns.map((col, index) => (
                            <TableHead
                                key={col.id}
                                className={cn(
                                    "text-xs font-semibold text-strong",
                                    col.align === "center" ? "text-center" : "text-left",
                                    index < columns.length - 1 && "border-r border-strong",
                                    col.width === "w-12" ? "w-12" : ""
                                )}
                                style={col.width && col.width !== "w-12" ? { width: col.width } : undefined}
                            >
                                {col.header}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.length > 0 ? (
                        data.map((row, rowIndex) => (
                            <TableRow key={rowIndex}>
                                {columns.map((col, colIndex) => (
                                    <TableCell
                                        key={col.id}
                                        className={cn(
                                            "text-xs px-3 py-2",
                                            col.align === "center" ? "text-center" : "text-left",
                                            colIndex < columns.length - 1 && "border-r border-strong",
                                            col.id === "index" && "font-bold text-primary"
                                        )}
                                    >
                                        {col.cellRender(row, rowIndex)}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell
                                colSpan={columns.length}
                                className="text-center py-4 text-tertiary text-xs"
                            >
                                {emptyText}
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
