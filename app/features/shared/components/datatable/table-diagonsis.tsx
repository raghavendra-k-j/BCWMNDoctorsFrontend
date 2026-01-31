import { Observer } from "mobx-react-lite";
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
} from "@/ui/components/table/table";
import { cn } from "@/ui/utils/cn";

export interface TableWithFormColumn<T = any> {
    id: string;
    header: string;
    headerRenderFn?: () => React.ReactNode;
    width?: string;
    minWidth?: string | number;
    stickyLeft?: boolean;
    headerClassName?: string;
    cellClassName?: string;
    cellRender: (row: T, index: number) => React.ReactNode;
}

export interface TableWithFormProps<T> {
    columns: TableWithFormColumn<T>[];
    data: T[];
    className?: string;
    compact?: boolean;
    maxHeight?: string;
    emptyMessage?: React.ReactNode;
}

export function TableWithForm<T = any>({ columns, data, className, compact, maxHeight, emptyMessage }: TableWithFormProps<T>) {
    const paddingClass = compact ? "px-2 py-1" : "px-3 py-2";
    return (
        <Observer>
            {() => (
                <div className={cn("flex flex-col", className)}>
                    {/* Header Table - Not part of scroll area */}
                    <div className="flex-none sticky top-0 z-30 bg-white">
                        <Table className={cn("border-separate border-spacing-0 table-fixed", maxHeight ? "border-r-2 border-default" : "")}>
                            <TableHeader className="bg-gray-100">
                                <TableRow>
                                    {columns.map((col) => (
                                        <TableHead
                                            key={col.id}
                                            className={cn(
                                                paddingClass,
                                                "text-left text-xs font-semibold text-on-surface bg-inherit border-b border-strong",
                                                col.stickyLeft && "sticky left-0 z-20 bg-gray-100 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]",
                                                col.headerClassName
                                            )}
                                            style={{
                                                width: col.width,
                                                minWidth: col.minWidth
                                            }}
                                        >
                                            {col.headerRenderFn ? col.headerRenderFn() : col.header}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                        </Table>
                    </div>

                    {/* Scrollable Body Table */}
                    <div
                        className={cn("flex-1 min-h-0", maxHeight ? "overflow-y-auto" : "")}
                        style={maxHeight ? { maxHeight } : undefined}
                    >
                        <Table className={cn("border-separate border-spacing-0 table-fixed", maxHeight ? "border-r-2 border-default" : "")}>
                            <TableBody>
                                {data.length === 0 && emptyMessage ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={columns.length}
                                            className={cn(paddingClass, "text-center py-8 text-gray-500 text-sm border-b border-default")}
                                        >
                                            {emptyMessage}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    data.map((row, index) => (
                                        <TableRow key={index}>
                                            {columns.map((col) => (
                                                <TableCell
                                                    key={col.id}
                                                    className={cn(
                                                        paddingClass,
                                                        "border-b border-default",
                                                        col.stickyLeft && "sticky left-0 z-10 bg-white shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]",
                                                        col.cellClassName
                                                    )}
                                                    style={{
                                                        width: col.width,
                                                        minWidth: col.minWidth
                                                    }}
                                                >
                                                    {col.cellRender(row, index)}
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            )}
        </Observer>
    );
}
