import React from "react";
import RecordsInfo from "../pagination/records-info";
import PageSizeSelector from "../pagination/page-size";
import { EasyPagination } from "@/ui/components/pagination";
import { cn } from "@/ui/utils/cn";

interface DataTableFooterProps {
  isLoading?: boolean;
  currentPage: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  onPageSizeChange: (size: number) => void;
  onPageChange: (page: number) => void;
  className?: string;
}

function DataTableFooter({
  isLoading = false,
  currentPage,
  pageSize,
  totalRecords,
  totalPages,
  onPageSizeChange,
  onPageChange,
  className,
}: DataTableFooterProps) {
  if (isLoading) {
    return (
      <div className={cn("flex items-center px-6 py-2", className)}>
        <div className="h-4 bg-gray-200 rounded animate-pulse w-32" />
        <div className="flex-1" />
        <div className="flex items-center gap-4">
          <div className="h-8 bg-gray-200 rounded animate-pulse w-16" />
          <div className="h-8 bg-gray-200 rounded animate-pulse w-24" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center px-6 py-2", className)}>
      <RecordsInfo
        currentPage={currentPage}
        pageSize={pageSize}
        totalRecords={totalRecords}
      />
      <div className="flex-1" />
      <div className="flex items-center gap-4">
        <PageSizeSelector
          onPageSizeChange={onPageSizeChange}
          defaultValue={pageSize}
        />
        {totalPages > 1 && (
          <EasyPagination
            totalPages={totalPages}
            currentPage={currentPage}
            onPageChange={onPageChange}
          />
        )}
      </div>
    </div>
  );
}

export default DataTableFooter;