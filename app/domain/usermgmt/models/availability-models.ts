import type { JsonObject } from "@/core/types/json";
import type { StaffId } from "@/domain/common/types/staff-id";
import { formatDate } from "@/core/utils/date-fmt";

export type AvailabilityId = number & { readonly __brand: unique symbol };

export enum DayOfWeek {
    MONDAY = "MONDAY",
    TUESDAY = "TUESDAY",
    WEDNESDAY = "WEDNESDAY",
    THURSDAY = "THURSDAY",
    FRIDAY = "FRIDAY",
    SATURDAY = "SATURDAY",
    SUNDAY = "SUNDAY",
}

export const DAY_OF_WEEK_LABELS: Record<DayOfWeek, string> = {
    [DayOfWeek.MONDAY]: "Monday",
    [DayOfWeek.TUESDAY]: "Tuesday",
    [DayOfWeek.WEDNESDAY]: "Wednesday",
    [DayOfWeek.THURSDAY]: "Thursday",
    [DayOfWeek.FRIDAY]: "Friday",
    [DayOfWeek.SATURDAY]: "Saturday",
    [DayOfWeek.SUNDAY]: "Sunday",
};

export const DAY_OF_WEEK_ORDER: DayOfWeek[] = [
    DayOfWeek.MONDAY,
    DayOfWeek.TUESDAY,
    DayOfWeek.WEDNESDAY,
    DayOfWeek.THURSDAY,
    DayOfWeek.FRIDAY,
    DayOfWeek.SATURDAY,
    DayOfWeek.SUNDAY,
];

export type BreakSlot = {
    start: string; // HH:mm format
    end: string; // HH:mm format
};

export type AvailabilityItemProps = {
    id: AvailabilityId;
    userId: StaffId;
    dayOfWeek: DayOfWeek;
    startTime: string; // HH:mm:ss format
    endTime: string; // HH:mm:ss format
    slotDuration: number; // minutes
    breakSlots: BreakSlot[];
    isRecurring: boolean;
    effectiveFrom: Date;
    effectiveTo: Date | null;
    isActive: boolean;
    createdBy: StaffId;
    createdAt: Date;
    updatedBy: StaffId | null;
    updatedAt: Date | null;
};

export class AvailabilityItem {
    public readonly id: AvailabilityId;
    public readonly userId: StaffId;
    public readonly dayOfWeek: DayOfWeek;
    public readonly startTime: string;
    public readonly endTime: string;
    public readonly slotDuration: number;
    public readonly breakSlots: BreakSlot[];
    public readonly isRecurring: boolean;
    public readonly effectiveFrom: Date;
    public readonly effectiveTo: Date | null;
    public readonly isActive: boolean;
    public readonly createdBy: StaffId;
    public readonly createdAt: Date;
    public readonly updatedBy: StaffId | null;
    public readonly updatedAt: Date | null;

    constructor(props: AvailabilityItemProps) {
        this.id = props.id;
        this.userId = props.userId;
        this.dayOfWeek = props.dayOfWeek;
        this.startTime = props.startTime;
        this.endTime = props.endTime;
        this.slotDuration = props.slotDuration;
        this.breakSlots = props.breakSlots;
        this.isRecurring = props.isRecurring;
        this.effectiveFrom = props.effectiveFrom;
        this.effectiveTo = props.effectiveTo;
        this.isActive = props.isActive;
        this.createdBy = props.createdBy;
        this.createdAt = props.createdAt;
        this.updatedBy = props.updatedBy;
        this.updatedAt = props.updatedAt;
    }

    static fromJson(json: JsonObject): AvailabilityItem {
        return new AvailabilityItem({
            id: json.id as AvailabilityId,
            userId: json.userId as StaffId,
            dayOfWeek: json.dayOfWeek as DayOfWeek,
            startTime: json.startTime,
            endTime: json.endTime,
            slotDuration: json.slotDuration,
            breakSlots: json.breakSlots || [],
            isRecurring: json.isRecurring,
            effectiveFrom: new Date(json.effectiveFrom),
            effectiveTo: json.effectiveTo ? new Date(json.effectiveTo) : null,
            isActive: json.isActive,
            createdBy: json.createdBy as StaffId,
            createdAt: new Date(json.createdAt),
            updatedBy: json.updatedBy as StaffId | null,
            updatedAt: json.updatedAt ? new Date(json.updatedAt) : null,
        });
    }

    get dayLabel(): string {
        return DAY_OF_WEEK_LABELS[this.dayOfWeek];
    }

    get startTime12h(): string {
        return formatTime12h(this.startTime);
    }

    get endTime12h(): string {
        return formatTime12h(this.endTime);
    }

    get timeRange(): string {
        return `${this.startTime12h} - ${this.endTime12h}`;
    }
}

function formatTime12h(time24: string): string {
    const [hours, minutes] = time24.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}
