import type { JsonObject } from "@/core/types/json";
import { PageInfo } from "@/domain/common/models/page-info";
import { FacilityUnavailability } from "./facility-unavailability";

export class QueryFacilityUnavailabilityReq {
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

export class QueryFacilityUnavailabilityRes {
    public readonly items: FacilityUnavailability[];
    public readonly pageInfo: PageInfo;

    constructor({ items, pageInfo }: { items: FacilityUnavailability[]; pageInfo: PageInfo }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): QueryFacilityUnavailabilityRes {
        return new QueryFacilityUnavailabilityRes({
            items: json.items.map((item: JsonObject) => FacilityUnavailability.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo)
        });
    }
}