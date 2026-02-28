import { DEFAULT_PAGE_NUMBER } from "@/features/shared/const/pagination-const";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useState, useEffect, useRef } from "react";

interface FilterPaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    totalCount?: number;
    pageSize?: number;
    className?: string;
}

export function FilterPagination(props: FilterPaginationProps) {
    const { currentPage, totalPages, onPageChange, totalCount, pageSize = 10, className } = props;
    const [jumpValue, setJumpValue] = useState((currentPage + 1).toString());
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setJumpValue((currentPage + 1).toString());
    }, [currentPage]);

    if (totalPages <= 1 && !totalCount) return null;

    const startItem = currentPage * pageSize + 1;
    const endItem = Math.min((currentPage + 1) * pageSize, totalCount || 0);

    const handleJumpSubmit = () => {
        const page = parseInt(jumpValue, 10) - 1;
        if (!isNaN(page) && page >= 0 && page < totalPages) {
            onPageChange(page);
        } else {
            setJumpValue((currentPage + 1).toString());
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            handleJumpSubmit();
            inputRef.current?.blur();
        } else if (e.key === "Escape") {
            setJumpValue((currentPage + 1).toString());
            inputRef.current?.blur();
        }
    };

    return (
        <div
            className={cn(
                "flex flex-col gap-2 p-2 bg-slate-50 border-t border-slate-100",
                className
            )}
        >
            {/* Top Row: Items Info & Navigation */}
            <div className="flex items-center justify-between">
                {totalCount !== undefined && (
                    <span className="text-[10px] font-medium text-slate-500 tabular-nums">
                        {startItem}-{endItem} of {totalCount}
                    </span>
                )}

                <div className="flex items-center gap-0.5 ml-auto">
                    {/* First Page */}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-md hover:bg-white border border-transparent hover:border-slate-200 disabled:opacity-30"
                        disabled={currentPage <= DEFAULT_PAGE_NUMBER}
                        onClick={() => onPageChange(DEFAULT_PAGE_NUMBER)}
                    >
                        <ChevronsLeft className="size-3 text-slate-600" />
                    </Button>

                    {/* Prev Page */}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-md hover:bg-white border border-transparent hover:border-slate-200 disabled:opacity-30"
                        disabled={currentPage <= DEFAULT_PAGE_NUMBER}
                        onClick={() => onPageChange(currentPage - 1)}
                    >
                        <ChevronLeft className="size-3 text-slate-600" />
                    </Button>

                    <span className="px-1.5 text-[10px] font-semibold text-slate-700 tabular-nums">
                        {currentPage + 1} / {Math.max(1, totalPages)}
                    </span>

                    {/* Next Page */}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-md hover:bg-white border border-transparent hover:border-slate-200 disabled:opacity-30"
                        disabled={currentPage >= totalPages - 1 || totalPages <= 1}
                        onClick={() => onPageChange(currentPage + 1)}
                    >
                        <ChevronRight className="size-3 text-slate-600" />
                    </Button>

                    {/* Last Page */}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-md hover:bg-white border border-transparent hover:border-slate-200 disabled:opacity-30"
                        disabled={currentPage >= totalPages - 1 || totalPages <= 1}
                        onClick={() => onPageChange(totalPages - 1)}
                    >
                        <ChevronsRight className="size-3 text-slate-600" />
                    </Button>
                </div>
            </div>


        </div>
    );
}
