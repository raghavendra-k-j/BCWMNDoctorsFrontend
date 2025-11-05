import type { JsonObject } from "@/core/types/json";

export class PagedRes<T> {
    content: T[];
    totalElements: number;
    pageNumber: number;
    pageSize: number;

    constructor({ content, totalElements, pageNumber, pageSize }: { content: T[]; totalElements: number; pageNumber: number; pageSize: number; }) {
        this.content = content;
        this.totalElements = totalElements;
        this.pageNumber = pageNumber;
        this.pageSize = pageSize;
    }

    static fromJson<T>(json: JsonObject, parser: (item: JsonObject) => T): PagedRes<T> {
        return new PagedRes({
            content: json.content.map(parser),
            totalElements: json.totalElements,
            pageNumber: json.pageNumber,
            pageSize: json.pageSize
        });
    }
}