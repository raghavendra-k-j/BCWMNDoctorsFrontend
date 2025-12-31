import { makeAutoObservable } from "mobx";

export class ClientSidePagination<T> {
    private allItems: T[] = [];
    private filteredItems: T[] = [];
    currentPage: number = 0; // 0-indexed to match project standard
    pageSize: number = 10;
    private filterFn: (item: T) => boolean = () => true;

    constructor(pageSize: number = 10) {
        this.pageSize = pageSize;
        makeAutoObservable(this);
    }

    setItems(items: T[]) {
        this.allItems = items;
        this.applyFilter();
    }

    setFilter(fn: (item: T) => boolean) {
        this.filterFn = fn;
        this.currentPage = 0; // Reset to first page when filtering
        this.applyFilter();
    }

    private applyFilter() {
        this.filteredItems = this.allItems.filter(this.filterFn);
        this.adjustCurrentPage();
    }

    private adjustCurrentPage() {
        const totalPages = this.totalPages;
        if (this.currentPage >= totalPages && totalPages > 0) {
            this.currentPage = totalPages - 1;
        } else if (totalPages === 0) {
            this.currentPage = 0;
        }
    }

    get pagedItems(): T[] {
        const start = this.currentPage * this.pageSize;
        return this.filteredItems.slice(start, start + this.pageSize);
    }

    get totalItems(): number {
        return this.filteredItems.length;
    }

    get totalPages(): number {
        return Math.ceil(this.totalItems / this.pageSize);
    }

    changePage(page: number) {
        if (page >= 0 && (page < this.totalPages || this.totalPages === 0)) {
            this.currentPage = page;
        }
    }

    changePageSize(size: number) {
        this.pageSize = size;
        this.currentPage = 0;
    }
}
