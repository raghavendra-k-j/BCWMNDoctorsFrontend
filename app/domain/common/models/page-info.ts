import type { JsonObject } from "@/core/types/json";

export type PageInfoProps = {
    totalItems: number;
    pageSize: number;
    currentPage: number;
}

export class PageInfo {
    public readonly totalItems: number;
    public readonly totalPages: number;
    public readonly pageSize: number;
    public readonly currentPage: number;

    constructor(props: PageInfoProps) {
        this.totalItems = props.totalItems;
        this.pageSize = props.pageSize;
        this.currentPage = props.currentPage;
        this.totalPages = Math.ceil(this.totalItems / this.pageSize);
    }

    static fromJson(json: JsonObject): PageInfo {
        return new PageInfo({
            totalItems: json.totalItems,
            pageSize: json.pageSize,
            currentPage: json.currentPage
        });
    }

    get hasPagination(): boolean {
        return this.totalPages > 1;
    }

}
