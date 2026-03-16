import { observer } from "mobx-react-lite";
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
} from "@/ui/components/table/table";
import { cn } from "@/ui/utils/cn";
import { Maximize2, Minimize2 } from "lucide-react";
import { useState } from "react";

export interface TableHeaderGroup {
    id: string; // Required for state tracking
    title: string;
    colSpan: number;
    className?: string;
    maximizable?: boolean;
}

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
    topHeaderGroups?: TableHeaderGroup[];
    data: T[];
    className?: string;
    compact?: boolean;
    maxHeight?: string;
    emptyMessage?: React.ReactNode;
}

export const TableWithForm = observer(function TableWithForm<T = any>({ columns, topHeaderGroups, data, className, compact, maxHeight, emptyMessage }: TableWithFormProps<T>) {
    const paddingClass = compact ? "px-2 py-1" : "px-3 py-2";
    const [maximizedGroupId, setMaximizedGroupId] = useState<string | null>(null);

    const toggleMaximized = (groupId: string) => {
        setMaximizedGroupId(prev => (prev === groupId ? null : groupId));
    };

    // Calculate which columns belong to which group
    let currentColumnIndex = 0;
    const groupsWithColumnRange = topHeaderGroups?.map(group => {
        const start = currentColumnIndex;
        const end = currentColumnIndex + group.colSpan;
        currentColumnIndex = end;
        return { ...group, start, end };
    });

    // Determine visible columns
    // If a group is maximized, we show:
    // 1. All columns in the maximized group
    // 2. Any column marked as sticky (to keep context like Diagnosis)
    const visibleColumns = columns.filter((col, idx) => {
        if (!maximizedGroupId) return true;
        const maximizedGroup = groupsWithColumnRange?.find(g => g.id === maximizedGroupId);
        if (!maximizedGroup) return true;

        const isInMaximizedGroup = idx >= maximizedGroup.start && idx < maximizedGroup.end;
        return isInMaximizedGroup || col.stickyLeft;
    });

    // Calculate adjusted colSpans for header groups
    const adjustedHeaderGroups = groupsWithColumnRange?.map(group => {
        const isMaximized = maximizedGroupId === group.id;
        const isAnyMaximized = maximizedGroupId !== null;

        // Count how many of this group's columns are actually visible
        const visibleColsInThisGroup = columns.slice(group.start, group.end)
            .filter((col, idx) => {
                const actualIdx = group.start + idx;
                if (!maximizedGroupId) return true;
                const mGroup = groupsWithColumnRange?.find(g => g.id === maximizedGroupId);
                const isInMGroup = actualIdx >= (mGroup?.start || 0) && actualIdx < (mGroup?.end || 0);
                return isInMGroup || col.stickyLeft;
            }).length;

        return {
            ...group,
            isMaximized,
            isVisible: visibleColsInThisGroup > 0,
            visibleColSpan: visibleColsInThisGroup
        };
    }).filter(g => g.isVisible);

    return (
        <div
            className={cn("flex flex-col relative overflow-auto border-t border-strong", className)}
            style={maxHeight ? { maxHeight } : undefined}
        >
            <Table className="border-separate border-spacing-0 table-fixed w-max min-w-full">
                <colgroup>
                    {visibleColumns.map((col) => (
                        <col
                            key={`col-${col.id}`}
                            style={{
                                width: col.width,
                                minWidth: col.minWidth
                            }}
                        />
                    ))}
                </colgroup>
                <TableHeader className="bg-gray-100 shadow-sm relative z-40">
                    {adjustedHeaderGroups && (
                        <TableRow>
                            {adjustedHeaderGroups.map((group, idx) => {
                                const isFirstVisibleGroupSticky = idx === 0 && visibleColumns[0]?.stickyLeft;
                                return (
                                    <TableHead
                                        key={`group-${group.id}`}
                                        colSpan={group.visibleColSpan}
                                        className={cn(
                                            paddingClass,
                                            "text-[11px] font-bold uppercase tracking-wider text-gray-700 border-b border-strong bg-gray-100 sticky top-0 z-50",
                                            isFirstVisibleGroupSticky && "sticky left-0 z-50 bg-gray-100",
                                            group.className
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-2 flex-1 justify-start">
                                                {/* {group.maximizable && (
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleMaximized(group.id)}
                                                        className="p-1 hover:bg-gray-200 rounded transition-colors"
                                                        title={group.isMaximized ? "Show Both" : "Expand to Full Table"}
                                                    >
                                                        {group.isMaximized ? (
                                                            <Minimize2 className="w-3.5 h-3.5 text-blue-600" />
                                                        ) : (
                                                            <Maximize2 className="w-3.5 h-3.5 text-gray-500" />
                                                        )}
                                                    </button>
                                                )} */}
                                                <span>{group.title}</span>
                                            </div>
                                        </div>
                                    </TableHead>
                                );
                            })}
                        </TableRow>
                    )}
                    <TableRow>
                        {visibleColumns.map((col) => (
                            <TableHead
                                key={col.id}
                                className={cn(
                                    paddingClass,
                                    "text-left text-xs font-semibold text-on-surface border-b border-strong bg-gray-100 sticky top-9 z-40",
                                    col.stickyLeft && "left-0 z-50 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]",
                                    col.headerClassName
                                )}
                            >
                                {col.headerRenderFn ? col.headerRenderFn() : col.header}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.length === 0 && emptyMessage ? (
                        <TableRow>
                            <TableCell
                                colSpan={visibleColumns.length}
                                className={cn(paddingClass, "text-center py-8 text-gray-500 text-sm border-b border-default")}
                            >
                                {emptyMessage}
                            </TableCell>
                        </TableRow>
                    ) : (
                        data.map((row, index) => (
                            <TableRow key={index} className="bg-white hover:bg-gray-50 transition-colors">
                                {visibleColumns.map((col) => (
                                    <TableCell
                                        key={col.id}
                                        className={cn(
                                            paddingClass,
                                            "border-b border-default bg-white",
                                            col.stickyLeft && "sticky left-0 z-20 bg-white shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]",
                                            col.cellClassName
                                        )}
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
    );
});
