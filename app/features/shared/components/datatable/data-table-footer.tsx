import { calculatePaginationRange, calculateTotalPages } from "@/core/utils/pagination";
import { Button } from "@/ui/components/button";
import { ButtonGroup } from "@/ui/components/button-group";
import { cn } from "@/ui/utils/cn";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { DataTablePageSize } from "./data-table-page-size";

interface DataTableFooterProps {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    pageSizeOptions?: number[];
    containerClassName?: string;
}

export function DataTableFooter(props: DataTableFooterProps) {
    const totalPages = calculateTotalPages({ totalItems: props.totalItems, pageSize: props.pageSize });
    const { startItem, endItem } = calculatePaginationRange({
        currentPage: props.currentPage,
        pageSize: props.pageSize,
        totalItems: props.totalItems,
    });

    return (
        <div className={cn("flex items-center justify-between px-4 py-2 border-t border-default", props.containerClassName)}>
            <DataTablePageSize
                onPageSizeChange={props.onPageSizeChange}
                value={props.pageSize}
                options={props.pageSizeOptions}
            />
            <PageInfoView
                currentPage={props.currentPage}
                totalPages={totalPages}
                startItem={startItem}
                endItem={endItem}
                totalItems={props.totalItems}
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
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(1)}
                    aria-label="Go to first page"
                >
                    <ChevronsLeft className="size-4" />
                </Button>
                <Button
                    variant="outline"
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(currentPage - 1)}
                    aria-label="Go to previous page"
                >
                    <ChevronLeft className="size-4" />
                    <span className="hidden md:block">Prev</span>
                </Button>
                <Button
                    variant="outline"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                    aria-label="Go to next page"
                >
                    <ChevronRight className="size-4" />
                    <span className="hidden md:block">Next</span>
                </Button>
                <Button
                    variant="outline"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(totalPages)}
                    aria-label="Go to last page"
                >
                    <ChevronsRight className="size-4" />
                </Button>
            </ButtonGroup>
        </div>
    );
}

function PageInfoView({
    currentPage,
    totalPages,
    startItem,
    endItem,
    totalItems,
}: {
    currentPage: number;
    totalPages: number;
    startItem: number;
    endItem: number;
    totalItems: number;
}) {
    const numStyle = { fontVariantNumeric: "tabular-nums" as const };
    return (
        <div
            className="mx-2 text-secondary select-none text-base-m hidden md:block"
            role="status"
            aria-live="polite"
            aria-atomic="true"
        >
            {totalItems > 0 ? (
                <>
                    <span className="text-default">Page</span>{" "}
                    <span className="font-medium" style={numStyle}>{currentPage}</span>{" "}
                    <span className="opacity-70">/</span>{" "}
                    <span className="font-medium" style={numStyle}>{totalPages}</span>
                    <span className="mx-2 opacity-50">•</span>
                    <span className="font-medium" style={numStyle}>{startItem}</span>
                    –
                    <span className="font-medium" style={numStyle}>{endItem}</span>{" "}
                    <span className="opacity-70">of</span>{" "}
                    <span className="font-medium" style={numStyle}>{totalItems}</span>
                </>
            ) : (
                <span>No results</span>
            )}
        </div>
    );
}