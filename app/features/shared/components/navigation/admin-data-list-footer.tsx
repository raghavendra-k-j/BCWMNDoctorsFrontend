import { calculatePaginationRange, calculateTotalPages } from "@/core/utils/pagination";
import { PageSizeSelector } from "@/features/shared/components/pagination/page-size-selector";
import Pagination, { PageInfoView } from "@/features/shared/components/pagination/pagination";
import { commonNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import { useTranslation } from 'react-i18next';

interface AdminDataListFooterProps {
    currentPage: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    pageSize: number;
    onPageSizeChange?: (size: number) => void;
    pageSizeOptions?: number[];
    containerClassName?: string;
    showButtonLabels?: boolean;
}

export function AdminDataListFooter(props: AdminDataListFooterProps) {
    const pageSize = props.pageSize;
    const totalPages = calculateTotalPages({ totalItems: props.totalItems, pageSize });
    const { t } = useTranslation(commonNamespace);
    const { startItem, endItem } = calculatePaginationRange({
        currentPage: props.currentPage + 1,
        pageSize,
        totalItems: props.totalItems,
    });
    return (
        <div
            className={cn(
                "flex flex-col sm:grid sm:grid-cols-[1fr_auto_1fr] items-center gap-3 px-6 py-2 border-t border-default bg-surface rounded-b-[--dialog-border-radius]",
                props.containerClassName
            )}
        >
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
                {props.onPageSizeChange && (
                    <PageSizeSelector
                        onPageSizeChange={props.onPageSizeChange}
                        value={props.pageSize}
                        options={props.pageSizeOptions}
                    />
                )}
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
                    showButtonLabels={props.showButtonLabels}
                />
            </div>
        </div>
    );
}
