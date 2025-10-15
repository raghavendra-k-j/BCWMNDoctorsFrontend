import type { JsonObject } from "@/core/types/json";
import type { UserId } from "@/domain/common/types/user-id";
import { PageInfo } from "@/domain/common/models/page-info";

export type NonWorkingDayId = number & { readonly __brand: unique symbol };

export enum NonWorkingDayType {
    HOLIDAY = "HOLIDAY",
    LEAVE = "LEAVE",
    CLINIC_CLOSED = "CLINIC_CLOSED",
}

export const NON_WORKING_DAY_TYPE_LABELS: Record<NonWorkingDayType, string> = {
    [NonWorkingDayType.HOLIDAY]: "Holiday",
    [NonWorkingDayType.LEAVE]: "Leave",
    [NonWorkingDayType.CLINIC_CLOSED]: "Clinic Closed",
};

export enum RecurrenceType {
    NONE = "NONE",
    YEARLY = "YEARLY",
    MONTHLY = "MONTHLY",
}

export const RECURRENCE_TYPE_LABELS: Record<RecurrenceType, string> = {
    [RecurrenceType.NONE]: "None",
    [RecurrenceType.YEARLY]: "Yearly",
    [RecurrenceType.MONTHLY]: "Monthly",
};

export type NonWorkingDayItemProps = {
    id: NonWorkingDayId;
    userId: UserId | null; // null for clinic-wide holidays
    date: Date;
    type: NonWorkingDayType;
    recurrenceType: RecurrenceType;
    description: string;
    createdBy: UserId;
    createdAt: Date;
    updatedBy: UserId | null;
    updatedAt: Date | null;
};

export class NonWorkingDayItem {
    public readonly id: NonWorkingDayId;
    public readonly userId: UserId | null;
    public readonly date: Date;
    public readonly type: NonWorkingDayType;
    public readonly recurrenceType: RecurrenceType;
    public readonly description: string;
    public readonly createdBy: UserId;
    public readonly createdAt: Date;
    public readonly updatedBy: UserId | null;
    public readonly updatedAt: Date | null;

    constructor(props: NonWorkingDayItemProps) {
        this.id = props.id;
        this.userId = props.userId;
        this.date = props.date;
        this.type = props.type;
        this.recurrenceType = props.recurrenceType;
        this.description = props.description;
        this.createdBy = props.createdBy;
        this.createdAt = props.createdAt;
        this.updatedBy = props.updatedBy;
        this.updatedAt = props.updatedAt;
    }

    static fromJson(json: JsonObject): NonWorkingDayItem {
        return new NonWorkingDayItem({
            id: json.id as NonWorkingDayId,
            userId: json.userId as UserId | null,
            date: new Date(json.date),
            type: json.type as NonWorkingDayType,
            recurrenceType: json.recurrenceType as RecurrenceType,
            description: json.description,
            createdBy: json.createdBy as UserId,
            createdAt: new Date(json.createdAt),
            updatedBy: json.updatedBy as UserId | null,
            updatedAt: json.updatedAt ? new Date(json.updatedAt) : null,
        });
    }

    get typeLabel(): string {
        return NON_WORKING_DAY_TYPE_LABELS[this.type];
    }

    get recurrenceLabel(): string {
        return RECURRENCE_TYPE_LABELS[this.recurrenceType];
    }

    get formattedDate(): string {
        return this.date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
}

export class QueryNonWorkingDaysReq {
    public readonly userId: UserId | null;
    public readonly page: number;
    public readonly pageSize: number;
    public readonly type: NonWorkingDayType | null;
    public readonly fromDate: Date | null;
    public readonly toDate: Date | null;

    constructor({
        userId,
        page,
        pageSize,
        type,
        fromDate,
        toDate,
    }: {
        userId: UserId | null;
        page: number;
        pageSize: number;
        type: NonWorkingDayType | null;
        fromDate: Date | null;
        toDate: Date | null;
    }) {
        this.userId = userId;
        this.page = page;
        this.pageSize = pageSize;
        this.type = type;
        this.fromDate = fromDate;
        this.toDate = toDate;
    }

    toJson(): JsonObject {
        return {
            userId: this.userId,
            page: this.page,
            pageSize: this.pageSize,
            type: this.type,
            fromDate: this.fromDate?.toISOString(),
            toDate: this.toDate?.toISOString(),
        };
    }
}

export class QueryNonWorkingDaysRes {
    public readonly items: NonWorkingDayItem[];
    public readonly pageInfo: PageInfo;

    constructor({
        items,
        pageInfo,
    }: {
        items: NonWorkingDayItem[];
        pageInfo: PageInfo;
    }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): QueryNonWorkingDaysRes {
        return new QueryNonWorkingDaysRes({
            items: json.items.map((item: JsonObject) => NonWorkingDayItem.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo),
        });
    }
}

export class CreateNonWorkingDayReq {
    public readonly userId: UserId | null;
    public readonly date: string; // YYYY-MM-DD format
    public readonly type: NonWorkingDayType;
    public readonly recurrenceType: RecurrenceType;
    public readonly description: string;

    constructor({
        userId,
        date,
        type,
        recurrenceType,
        description,
    }: {
        userId: UserId | null;
        date: string;
        type: NonWorkingDayType;
        recurrenceType: RecurrenceType;
        description: string;
    }) {
        this.userId = userId;
        this.date = date;
        this.type = type;
        this.recurrenceType = recurrenceType;
        this.description = description;
    }

    toJson(): JsonObject {
        return {
            userId: this.userId,
            date: this.date,
            type: this.type,
            recurrenceType: this.recurrenceType,
            description: this.description,
        };
    }
}

export class UpdateNonWorkingDayReq {
    public readonly id: NonWorkingDayId;
    public readonly userId: UserId | null;
    public readonly date: string;
    public readonly type: NonWorkingDayType;
    public readonly recurrenceType: RecurrenceType;
    public readonly description: string;

    constructor({
        id,
        userId,
        date,
        type,
        recurrenceType,
        description,
    }: {
        id: NonWorkingDayId;
        userId: UserId | null;
        date: string;
        type: NonWorkingDayType;
        recurrenceType: RecurrenceType;
        description: string;
    }) {
        this.id = id;
        this.userId = userId;
        this.date = date;
        this.type = type;
        this.recurrenceType = recurrenceType;
        this.description = description;
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            userId: this.userId,
            date: this.date,
            type: this.type,
            recurrenceType: this.recurrenceType,
            description: this.description,
        };
    }
}

export class DeleteNonWorkingDayReq {
    public readonly id: NonWorkingDayId;

    constructor({ id }: { id: NonWorkingDayId }) {
        this.id = id;
    }

    toJson(): JsonObject {
        return {
            id: this.id,
        };
    }
}
