import type { JsonObject } from "@/core/types/json";
import { PageInfo } from "@/domain/common/models/page-info";
import { UserListItem } from "@/domain/usermgmt/models/user-list-item";

export class QueryUsersReq {
    public readonly page: number;
    public readonly pageSize: number;
    public readonly searchQuery: string | null;

    constructor({ page, pageSize, searchQuery }: { page: number; pageSize: number; searchQuery: string | null }) {
        this.page = page;
        this.pageSize = pageSize;
        this.searchQuery = searchQuery;
    }

    toJson(): JsonObject {
        return {
            page: this.page,
            pageSize: this.pageSize,
            searchQuery: this.searchQuery
        };
    }
}

export class QueryUsersRes {
    public readonly items: UserListItem[];
    public readonly pageInfo: PageInfo;

    constructor({ items, pageInfo }: { items: UserListItem[]; pageInfo: PageInfo }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): QueryUsersRes {
        return new QueryUsersRes({
            items: json.items.map((item: JsonObject) => UserListItem.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo)
        });
    }
}