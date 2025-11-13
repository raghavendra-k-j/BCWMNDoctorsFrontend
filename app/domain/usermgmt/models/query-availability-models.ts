import type { JsonObject } from "@/core/types/json";
import type { StaffId } from "@/domain/common/types/staff-id";
import { PageInfo } from "@/domain/common/models/page-info";
import { AvailabilityItem, type DayOfWeek } from "./availability-models";

export class QueryAvailabilityReq {
    public readonly userId: StaffId;
    public readonly page: number;
    public readonly pageSize: number;
    public readonly dayOfWeek: DayOfWeek | null;
    public readonly isActive: boolean | null;

    constructor({
        userId,
        page,
        pageSize,
        dayOfWeek,
        isActive
    }: {
        userId: StaffId;
        page: number;
        pageSize: number;
        dayOfWeek: DayOfWeek | null;
        isActive: boolean | null;
    }) {
        this.userId = userId;
        this.page = page;
        this.pageSize = pageSize;
        this.dayOfWeek = dayOfWeek;
        this.isActive = isActive;
    }

    toJson(): JsonObject {
        return {
            userId: this.userId,
            page: this.page,
            pageSize: this.pageSize,
            dayOfWeek: this.dayOfWeek,
            isActive: this.isActive,
        };
    }
}

export class QueryAvailabilityRes {
    public readonly items: AvailabilityItem[];
    public readonly pageInfo: PageInfo;

    constructor({
        items,
        pageInfo
    }: {
        items: AvailabilityItem[];
        pageInfo: PageInfo;
    }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): QueryAvailabilityRes {
        return new QueryAvailabilityRes({
            items: json.items.map((item: JsonObject) => AvailabilityItem.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo),
        });
    }
}
