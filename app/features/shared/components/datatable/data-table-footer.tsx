import { calculatePaginationRange, calculateTotalPages } from "@/core/utils/pagination";
import { DEFAULT_PAGE_NUMBER } from "@/features/shared/const/pagination-const";
import { commonNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import Pagination from "@/features/shared/components/pagination/pagination";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from 'react-i18next';
import { PageSizeSelector } from "../pagination/page-size-selector";
import { PageInfoView, PageNumberView } from "@/features/shared/components/pagination/pagination";

interface DataTableFooterProps {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
    pageSizeOptions?: number[];
    containerClassName?: string;
    showPageJump?: boolean;
    showButtonLabels?: boolean;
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
        <div
            className={cn(
                "flex flex-col sm:grid sm:grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-3 border-t border-default bg-surface rounded-b-[--dialog-border-radius]",
                props.containerClassName
            )}
        >
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
                <PageSizeSelector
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

            <div className="flex justify-end">
                <Pagination
                    currentPage={props.currentPage}
                    totalPages={totalPages}
                    onPageChange={props.onPageChange}
                    showPageJump={props.showPageJump}
                    showButtonLabels={props.showButtonLabels}
                />
            </div>
        </div>
    );
}
