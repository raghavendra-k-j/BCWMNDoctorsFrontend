import type { JsonObject } from "@/core/types/json";
import { PageInfo } from "@/domain/common/models/page-info";
import { DoctorAvailability } from "./doctor-availability";

export class QueryDoctorAvailabilityReq {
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

export class QueryDoctorAvailabilityRes {
    public readonly items: DoctorAvailability[];
    public readonly pageInfo: PageInfo;

    constructor({ items, pageInfo }: { items: DoctorAvailability[]; pageInfo: PageInfo }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): QueryDoctorAvailabilityRes {
        return new QueryDoctorAvailabilityRes({
            items: json.items.map((item: JsonObject) => DoctorAvailability.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo)
        });
    }
}