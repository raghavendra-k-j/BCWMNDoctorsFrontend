import type { JsonObject } from "@/core/types/json";
import { PageInfo } from "@/domain/common/models/page-info";
import { DoctorUnavailability } from "./doctor-unavailability";

export class QueryDoctorUnavailabilityReq {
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

export class QueryDoctorUnavailabilityRes {
    public readonly items: DoctorUnavailability[];
    public readonly pageInfo: PageInfo;

    constructor({ items, pageInfo }: { items: DoctorUnavailability[]; pageInfo: PageInfo }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): QueryDoctorUnavailabilityRes {
        return new QueryDoctorUnavailabilityRes({
            items: json.items.map((item: JsonObject) => DoctorUnavailability.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo)
        });
    }
}