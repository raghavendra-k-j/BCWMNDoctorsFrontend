import { calculatePaginationRange, calculateTotalPages } from "@/core/utils/pagination";
import { Button } from "@/ui/components/button";
import { ButtonGroup } from "@/ui/components/button-group";
import { cn } from "@/ui/utils/cn";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

/* 
A Easy to use wrapper around the pagination, range and page number views for admin data lists.
Provides: Pagination, Range Info and Page Number display.
*/

interface AdminDataListFooterProps {
    currentPage: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    pageSize: number;
    containerClassName?: string;
}

export function AdminDataListFooter(props: AdminDataListFooterProps) {
    const pageSize = props.pageSize;
    const totalPages = calculateTotalPages({ totalItems: props.totalItems, pageSize });
    const { startItem, endItem } = calculatePaginationRange({
        currentPage: props.currentPage,
        pageSize,
        totalItems: props.totalItems,
    });
    return (
        <div className={cn("flex items-center px-6 py-2 border-t border-default bg-surface justify-between", props.containerClassName)}>
            <RangeInfoView
                startItem={startItem}
                endItem={endItem}
                totalItems={props.totalItems}
            />
            <PageNumberView
                currentPage={props.currentPage}
                totalPages={totalPages}
            />
            <Pagination
                currentPage={props.currentPage}
                totalPages={totalPages}
                onPageChange={props.onPageChange}
            />
        </div>
    );
}

function Pagination({
    currentPage,
    totalPages,
    onPageChange,
}: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}) {
    return (
        <div className="flex flex-row">
            <ButtonGroup>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(1)}
                    aria-label="Go to first page"
                    title="Go to first page"
                >
                    <ChevronsLeft className="size-4" />
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(currentPage - 1)}
                    aria-label="Go to previous page"
                    title="Go to previous page"
                >
                    <ChevronLeft className="size-4" />
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                    aria-label="Go to next page"
                    title="Go to next page"
                >
                    <ChevronRight className="size-4" />
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(totalPages)}
                    aria-label="Go to last page"
                    title="Go to last page"
                >
                    <ChevronsRight className="size-4" />
                </Button>
            </ButtonGroup>
        </div>
    );
}

function RangeInfoView({
    startItem,
    endItem,
    totalItems,
}: {
    startItem: number;
    endItem: number;
    totalItems: number;
}) {
    const numStyle = { fontVariantNumeric: "tabular-nums" as const };
    return (
        <div
            className="text-default select-none text-sm text-start"
            role="status"
            aria-live="polite"
            aria-atomic="true"
        >
            {totalItems > 0 ? (
                <div className="text-sm">
                    Showing {" "}
                    <span className="font-medium" style={numStyle}>{startItem}</span>
                    –
                    <span className="font-medium" style={numStyle}>{endItem}</span>{" "}
                    of{" "}
                    <span className="font-medium" style={numStyle}>{totalItems}</span>
                </div>
            ) : (
                <span>No results</span>
            )}
        </div>
    );
}

function PageNumberView({
    currentPage,
    totalPages,
}: {
    currentPage: number;
    totalPages: number;
}) {
    const numStyle = { fontVariantNumeric: "tabular-nums" as const };
    return (
        <div className="text-default select-none text-sm text-cente font-semibold">
            Page <span className="font-medium" style={numStyle}>{currentPage}</span> of{" "}
            <span className="font-medium" style={numStyle}>{totalPages}</span>
        </div>
    );
}