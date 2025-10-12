import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Button } from "@/ui/components/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/components/select";
import { ButtonGroup } from "@/ui/components/button-group";
import { Input } from "@/ui/components/input";
import { calculatePaginationRange } from "@/core/utils/pagination";
import { useDataTable } from "./data-table";
import { toast } from "@/ui/components/toast";

interface NavigationButtonProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  disabled: boolean;
  className?: string;
  showLabel?: boolean;
  text?: string;
  iconPosition?: "left" | "right";
}

function NavigationButton({
  icon: Icon,
  label,
  onClick,
  disabled,
  className,
  showLabel = false,
  text,
  iconPosition = "left",
}: NavigationButtonProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      className={className}
      onClick={onClick}
      disabled={disabled}
    >
      {showLabel ? (
        <>
          {iconPosition === "left" && <Icon className="size-4 mr-1" />}
          {text}
          {iconPosition === "right" && <Icon className="size-4 ml-1" />}
        </>
      ) : (
        <>
          <span className="sr-only">{label}</span>
          <Icon className="size-4" />
        </>
      )}
    </Button>
  );
}

export function DataTableFooter() {
  const { table, pagination } = useDataTable();

  if (!pagination) {
    return null;
  }

  const totalItems = pagination?.totalItems;
  const totalPages = pagination?.totalPages;
  const pageSizeOptions = pagination?.pageSizeOptions ?? [10, 20, 30, 40, 50];

  const currentPage = table.getState().pagination.pageIndex + 1;
  const pageSize = table.getState().pagination.pageSize;
  const totalPageCount = totalPages ?? table.getPageCount();
  const canGetPreviousPage = currentPage > 1;
  const canGetNextPage = currentPage < totalPageCount;

  const { startItem, endItem } = calculatePaginationRange({
    currentPage,
    pageSize,
    totalItems,
  });

  return (
    <div className="flex flex-col gap-3 border-t border-default bg-surface px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
      {/* Page info - centered on mobile, left on desktop */}
      <div className="text-sm text-center lg:text-left">
        <span className="font-medium text-secondary">
          Page {currentPage} of {totalPageCount}
        </span>
        {totalItems !== undefined && (
          <span className="text-secondary ml-2">
            ({startItem}-{endItem} of {totalItems})
          </span>
        )}
      </div>

      {/* Controls - stacked on mobile, inline on desktop */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:gap-4">
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <span className="text-sm font-medium whitespace-nowrap">Rows:</span>
          <Select
            value={`${pageSize}`}
            onValueChange={(value) => {
              table.setPageSize(Number(value));
            }}
          >
            <SelectTrigger className="h-8 w-[70px]">
              <SelectValue placeholder={pageSize} />
            </SelectTrigger>
            <SelectContent side="top">
              {pageSizeOptions.map((pageSizeOption) => (
                <SelectItem key={pageSizeOption} value={`${pageSizeOption}`}>
                  {pageSizeOption}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-center gap-2 sm:justify-end">
          <span className="text-sm font-medium whitespace-nowrap">Go to:</span>
          <Input
            type="number"
            min={1}
            max={totalPageCount}
            defaultValue={currentPage}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const value = e.currentTarget.value.trim();
                const page = Number(value);

                if (value === '' || isNaN(page) || page < 1 || page > totalPageCount) {
                  toast.error(`Please enter a valid page number between 1 and ${totalPageCount}`);
                  return;
                }

                table.setPageIndex(page - 1);
              }
            }}
            className="h-8 w-[70px] text-center"
            placeholder={currentPage.toString()}
          />
        </div>
      </div>

      {/* Navigation buttons - centered on mobile, right on desktop */}
      <ButtonGroup className="flex justify-center">
        <NavigationButton
          icon={ChevronsLeft}
          label="Go to first page"
          onClick={() => table.setPageIndex(0)}
          disabled={!canGetPreviousPage}
          className="h-8 px-2"
        />
        <NavigationButton
          icon={ChevronLeft}
          label="Go to previous page"
          onClick={() => table.previousPage()}
          disabled={!canGetPreviousPage}
          className="h-8 px-2"
        />
        <NavigationButton
          icon={ChevronRight}
          label="Go to next page"
          onClick={() => table.nextPage()}
          disabled={!canGetNextPage}
          className="h-8 px-2"
        />
        <NavigationButton
          icon={ChevronsRight}
          label="Go to last page"
          onClick={() => table.setPageIndex(totalPageCount - 1)}
          disabled={!canGetNextPage}
          className="h-8 px-2"
        />
      </ButtonGroup>
    </div>
  );
}
