import { DEFAULT_PAGE_NUMBER } from "@/features/shared/const/pagination-const";
import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ButtonGroup } from "@/ui/components/button-group";
import { Input } from "@/ui/components/input";
import { TooltipView } from '@/ui/components/tooltip';
import { cn } from "@/ui/utils/cn";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from 'react-i18next';

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    showPageJump?: boolean;
    showButtonLabels?: boolean;
}

interface PageJumpInputProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onClose: () => void;
}

export function Pagination(props: PaginationProps) {
    const { currentPage, totalPages, onPageChange, showPageJump = true, showButtonLabels = true } = props;
    const { t } = useTranslation(baseNamespace);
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
                        disabled={currentPage <= DEFAULT_PAGE_NUMBER || totalPages <= 1}
                        onClick={() => onPageChange(DEFAULT_PAGE_NUMBER)}
                        aria-label={t('pagination.aria-first')}
                        title={t('pagination.aria-first')}
                    >
                        <ChevronsLeft className="size-4" />
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage <= DEFAULT_PAGE_NUMBER || totalPages <= 1}
                        onClick={() => onPageChange(currentPage - 1)}
                        aria-label={t('pagination.aria-prev')}
                        title={t('pagination.aria-prev')}
                    >
                        <ChevronLeft className="size-4" />
                        {showButtonLabels && <span className="hidden md:inline ml-1">{t('pagination.btn-prev')}</span>}
                    </Button>

                    <TooltipView
                        trigger={<Button
                            variant="outline"
                            size="sm"
                            disabled={totalPages <= 1}
                            onClick={() => showPageJump && setShowJumpInput(true)}
                            className="min-w-20"
                        >
                            {Math.min(currentPage + 1, totalPages)} / {totalPages}
                        </Button>}
                        content={t('pagination.jump-tooltip')}
                    />

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage >= totalPages - 1 || totalPages <= 1}
                        onClick={() => onPageChange(currentPage + 1)}
                        aria-label={t('pagination.aria-next')}
                        title={t('pagination.aria-next')}
                    >
                        {showButtonLabels && <span className="hidden md:inline mr-1">{t('pagination.btn-next')}</span>}
                        <ChevronRight className="size-4" />
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        disabled={currentPage >= totalPages - 1 || totalPages <= 1}
                        onClick={() => onPageChange(totalPages - 1)}
                        aria-label={t('pagination.aria-last')}
                        title={t('pagination.aria-last')}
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
    const { t } = useTranslation(baseNamespace);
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
            <span className="text-sm text-secondary whitespace-nowrap">{t('pagination.go-to-page')}</span>
            <Input
                ref={inputRef}
                type="number"
                min={1}
                max={totalPages}
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onBlur={handleInputSubmit}
                className={cn("w-16 h-8 text-center", error && "border-destructive focus-visible:ring-destructive")}
                aria-label={t('pagination.aria-gotopage', { page: currentPage + 1 })}
            />
            <span className="text-sm text-secondary">/ {totalPages}</span>
            <Button variant="ghost" size="sm" onClick={onClose} className="h-8 px-2">
                <X className="size-4" />
            </Button>
        </div>
    );
}

export default Pagination;

export function PageInfoView(props: { startItem: number; endItem: number; totalItems: number; className?: string }) {
    const { startItem, endItem, totalItems, className } = props;
    const { t } = useTranslation(baseNamespace);
    const recordCount = endItem - startItem + 1;
    return (
        <div className={cn("text-secondary text-sm font-medium tabular-nums", className)} role="status" aria-live="polite" aria-atomic="true">
            {totalItems > 0 ? (
                <span>
                    {t('pagination.range', {
                        count: recordCount,
                        start: startItem,
                        end: endItem,
                        total: totalItems
                    })}
                </span>
            ) : (
                <span className="text-muted">{t('pagination.no-results')}</span>
            )}
        </div>
    );
}

export function PageNumberView(props: { currentPage: number; totalPages: number; className?: string }) {
    const { currentPage, totalPages, className } = props;
    const { t } = useTranslation(baseNamespace);
    return (
        <TooltipView
            trigger={<div className={cn("text-default select-none text-sm text-center font-semibold", className)} role="status" aria-live="polite">
                {t('pagination.aria-current', { current: currentPage + 1, total: totalPages })}
            </div>}
            content={t('pagination.jump-tooltip')}
        />
    );
}

