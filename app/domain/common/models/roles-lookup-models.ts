import type { JsonObject } from "@/core/types/json";
import { PageInfo } from "./page-info";
import { RoleLookupItem } from "./role-lookup-item";

export class RolesLookupReq {
    searchQuery: string | null;
    isActive: boolean | null;

    constructor({ searchQuery, isActive = null }: { searchQuery: string | null; isActive?: boolean | null; }) {
        this.searchQuery = searchQuery;
        this.isActive = isActive;
    }

    toJson(): JsonObject {
        return {
            searchQuery: this.searchQuery,
            isActive: this.isActive,
        };
    }
}

export class RolesLookupRes {
    items: RoleLookupItem[];
    pageInfo: PageInfo;

    constructor({ items, pageInfo }: { items: RoleLookupItem[]; pageInfo: PageInfo; }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): RolesLookupRes {
        return new RolesLookupRes({
            items: (json.items as JsonObject[]).map(item => RoleLookupItem.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo),
        });
    }
}