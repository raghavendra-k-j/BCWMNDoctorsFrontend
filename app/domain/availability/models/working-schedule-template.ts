import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { TimeValue } from "@/domain/common/models/time-value";

export type WorkingScheduleTemplateProps = {
    id: number;
    doctorId: number;
    name: string;
    effectiveFromDate: Date;
    effectiveToDate: Date | null;
    slotDurationMinutes: number;
    bufferBeforeMinutes: number;
    bufferAfterMinutes: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
};

export class WorkingScheduleTemplate {
    public readonly id: number;
    public readonly doctorId: number;
    public readonly name: string;
    public readonly effectiveFromDate: Date;
    public readonly effectiveToDate: Date | null;
    public readonly slotDurationMinutes: number;
    public readonly bufferBeforeMinutes: number;
    public readonly bufferAfterMinutes: number;
    public readonly isActive: boolean;
    public readonly createdAt: Date;
    public readonly updatedAt: Date;

    constructor(props: WorkingScheduleTemplateProps) {
        this.id = props.id;
        this.doctorId = props.doctorId;
        this.name = props.name;
        this.effectiveFromDate = props.effectiveFromDate;
        this.effectiveToDate = props.effectiveToDate;
        this.slotDurationMinutes = props.slotDurationMinutes;
        this.bufferBeforeMinutes = props.bufferBeforeMinutes;
        this.bufferAfterMinutes = props.bufferAfterMinutes;
        this.isActive = props.isActive;
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
    }

    static fromJson(json: JsonObject): WorkingScheduleTemplate {
        return new WorkingScheduleTemplate({
            id: json.id,
            doctorId: json.doctorId,
            name: json.name,
            effectiveFromDate: new Date(json.effectiveFromDate),
            effectiveToDate: json.effectiveToDate ? new Date(json.effectiveToDate) : null,
            slotDurationMinutes: json.slotDurationMinutes,
            bufferBeforeMinutes: json.bufferBeforeMinutes,
            bufferAfterMinutes: json.bufferAfterMinutes,
            isActive: json.isActive,
            createdAt: new Date(json.createdAt),
            updatedAt: new Date(json.updatedAt),
        });
    }
}