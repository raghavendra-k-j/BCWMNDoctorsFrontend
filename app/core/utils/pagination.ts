export interface PaginationRange {
    startItem: number;
    endItem: number;
}

export interface PaginationRangeOptions {
    currentPage: number;
    pageSize: number;
    totalItems?: number;
}

export function calculatePaginationRange({
    currentPage,
    pageSize,
    totalItems,
}: PaginationRangeOptions): PaginationRange {
    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = currentPage * pageSize;
    const adjustedStartItem = totalItems ? Math.min(startItem, totalItems) : startItem;
    const adjustedEndItem = totalItems ? Math.min(endItem, totalItems) : endItem;
    return {
        startItem: adjustedStartItem,
        endItem: adjustedEndItem,
    };
}

export function calculateTotalPages({ totalItems, pageSize }: { totalItems: number; pageSize: number }): number {
    return Math.ceil(totalItems / pageSize);
}