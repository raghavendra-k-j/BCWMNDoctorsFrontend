import type { JsonObject } from "@/core/types/json";
import { PageInfo } from "./page-info";
import { RoleLookupItem } from "./role-lookup-item";

export class LookupRolesReq {
    searchQuery: string | null;

    constructor({ searchQuery }: { searchQuery: string | null; }) {
        this.searchQuery = searchQuery;
    }

    toJson(): JsonObject {
        return {
            searchQuery: this.searchQuery,
        };
    }
}

export class LookupRolesRes {
    items: RoleLookupItem[];
    pageInfo: PageInfo;

    constructor({ items, pageInfo }: { items: RoleLookupItem[]; pageInfo: PageInfo; }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): LookupRolesRes {
        return new LookupRolesRes({
            items: (json.items as JsonObject[]).map(item => RoleLookupItem.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo),
        });
    }
}