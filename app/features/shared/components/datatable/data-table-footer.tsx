import { calculatePaginationRange, calculateTotalPages } from "@/core/utils/pagination";
import { Button } from "@/ui/components/button";
import { ButtonGroup } from "@/ui/components/button-group";
import { Input } from "@/ui/components/input";
import { cn } from "@/ui/utils/cn";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X } from "lucide-react";
import { DataTablePageSize } from "./data-table-page-size";
import { useState, useRef, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import { commonNamespace } from "@/i18n/namespaces";
import { logger } from "@/core/utils/logger";

interface DataTableFooterProps {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    pageSizeOptions?: number[];
    containerClassName?: string;
    showPageJump?: boolean;
}

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    showPageJump?: boolean;
}

interface PageJumpInputProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onClose: () => void;
}

interface PageInfoViewProps {
    startItem: number;
    endItem: number;
    totalItems: number;
    className?: string;
}

export function DataTableFooter(props: DataTableFooterProps) {
    const totalPages = calculateTotalPages({ totalItems: props.totalItems, pageSize: props.pageSize });
    const { startItem, endItem } = calculatePaginationRange({
        currentPage: props.currentPage + 1,
        pageSize: props.pageSize,
        totalItems: props.totalItems,
    });

    return (
        <div className={cn(
            "flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-default bg-surface",
            props.containerClassName
        )}>
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
                <DataTablePageSize
                    onPageSizeChange={props.onPageSizeChange}
                    value={props.pageSize}
                    options={props.pageSizeOptions}
                />
                <PageInfoView
                    startItem={startItem}
                    endItem={endItem}
                    totalItems={props.totalItems}
                    className="sm:hidden"
                />
            </div>

            <PageInfoView
                startItem={startItem}
                endItem={endItem}
                totalItems={props.totalItems}
                className="hidden sm:block"
            />

            <Pagination
                currentPage={props.currentPage}
                totalPages={totalPages}
                onPageChange={props.onPageChange}
                showPageJump={props.showPageJump}
            />
        </div>
    );
}

function Pagination(props: PaginationProps) {
    const { currentPage, totalPages, onPageChange, showPageJump = true } = props;
    const { t } = useTranslation(commonNamespace);
    const [showJumpInput, setShowJumpInput] = useState(false);

    const handleJumpPageChange = (page: number) => {
        onPageChange(page);
        setShowJumpInput(false);
    };

    return (
        <div className="flex items-center gap-2">
            {showPageJump && showJumpInput && (
                <PageJumpInput
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handleJumpPageChange}
                    onClose={() => setShowJumpInput(false)}
                />
            )}

            {!showJumpInput && (
                <ButtonGroup className="flex-wrap">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage <= 0 || totalPages <= 1}
                        onClick={() => onPageChange(0)}
                        aria-label={t('pagination_first_page_aria')}
                    >
                        <ChevronsLeft className="size-4" />
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage <= 0 || totalPages <= 1}
                        onClick={() => onPageChange(currentPage - 1)}
                        aria-label={t('pagination_previous_page_aria')}
                    >
                        <ChevronLeft className="size-4" />
                        <span className="hidden md:inline ml-1">{t('pagination_btn_previous')}</span>
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={totalPages <= 1}
                        onClick={() => showPageJump && setShowJumpInput(true)}
                        className="min-w-20"
                    >
                        {currentPage + 1} / {totalPages}
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage >= totalPages - 1 || totalPages <= 1}
                        onClick={() => onPageChange(currentPage + 1)}
                        aria-label={t('pagination_next_page_aria')}
                    >
                        <span className="hidden md:inline mr-1">{t('pagination_btn_next')}</span>
                        <ChevronRight className="size-4" />
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage >= totalPages - 1 || totalPages <= 1}
                        onClick={() => onPageChange(totalPages - 1)}
                        aria-label={t('pagination_last_page_aria')}
                    >
                        <ChevronsRight className="size-4" />
                    </Button>
                </ButtonGroup>
            )}
        </div>
    );
}

function PageJumpInput(props: PageJumpInputProps) {
    const { currentPage, totalPages, onPageChange, onClose } = props;
    const { t } = useTranslation(commonNamespace);
    const [inputValue, setInputValue] = useState((currentPage + 1).toString());
    const [error, setError] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);
        setError(false);
    };

    const handleInputSubmit = () => {
        const page = parseInt(inputValue, 10) - 1;
        if (!isNaN(page) && page >= 0 && page < totalPages) {
            onPageChange(page);
        } else {
            setError(true);
            setInputValue((currentPage + 1).toString());
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleInputSubmit();
        } else if (e.key === 'Escape') {
            onClose();
        }
    };

    return (
        <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2 duration-200">
            <span className="text-sm text-secondary whitespace-nowrap">
                {t('pagination_go_to_page')}
            </span>
            <Input
                ref={inputRef}
                type="number"
                min={1}
                max={totalPages}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onBlur={handleInputSubmit}
                className={cn(
                    "w-16 h-8 text-center",
                    error && "border-destructive focus-visible:ring-destructive"
                )}
                aria-label={t('pagination_go_to_page_aria', { page: currentPage + 1 })}
            />
            <span className="text-sm text-secondary">/ {totalPages}</span>
            <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-8 px-2"
            >
                <X className="size-4" />
            </Button>
        </div>
    );
}

function PageInfoView(props: PageInfoViewProps) {
    const { startItem, endItem, totalItems, className } = props;
    const { t } = useTranslation(commonNamespace);
    const recordCount = endItem - startItem + 1;
    return (
        <div
            className={cn(
                "text-secondary text-sm font-medium tabular-nums",
                className
            )}
            role="status"
            aria-live="polite"
            aria-atomic="true"
        >
            {totalItems > 0 ? (
                <span>
                    {t('pagination_records_range', {
                        count: recordCount,
                        start: startItem,
                        end: endItem,
                        total: totalItems
                    })}
                </span>
            ) : (
                <span className="text-muted">
                    {t('pagination_no_results')}
                </span>
            )}
        </div>
    );
}

