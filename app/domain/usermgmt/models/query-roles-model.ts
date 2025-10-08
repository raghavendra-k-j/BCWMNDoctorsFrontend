import type { JsonObject } from "@/core/types/json";
import { PageInfo } from "@/domain/common/models/page-info";
import { RoleItem } from "./role-item";

export class QueryRolesReq {

    public page: number;
    public pageSize: number;
    public searchQuery: string | null = null;

    constructor({
        page, pageSize, searchQuery
    }: {
        page: number;
        pageSize: number;
        searchQuery: string | null;
    }) {
        this.page = page;
        this.pageSize = pageSize;
        this.searchQuery = searchQuery;
    }

    toJson(): JsonObject {
        return {
            page: this.page,
            pageSize: this.pageSize,
            searchQuery: this.searchQuery,
        };
    }
}


export class QueryRolesRes {

    public items: RoleItem[];
    public pageInfo: PageInfo;

    constructor({ items, pageInfo }: { items: RoleItem[]; pageInfo: PageInfo; }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): QueryRolesRes {
        return new QueryRolesRes({
            items: (json.items as JsonObject[]).map(item => RoleItem.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo),
        });
    }
}