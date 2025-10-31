import type { JsonObject } from "@/core/types/json";
import { TimeValue } from "@/domain/common/models/time-value";


export class BreakSlotItem {
    public readonly id: number;
    public readonly startTime: TimeValue;
    public readonly endTime: TimeValue;
    public readonly label: string;

    constructor({ id, startTime, endTime, label }: { id: number; startTime: TimeValue; endTime: TimeValue; label: string; }) {
        this.id = id;
        this.startTime = startTime;
        this.endTime = endTime;
        this.label = label;
    }

    public get durationInMinutes(): number {
        return this.endTime.totalMinutes - this.startTime.totalMinutes;
    }

    static fromJson(json: JsonObject): BreakSlotItem {
        return new BreakSlotItem({
            id: json.id,
            startTime: TimeValue.fromJson(json.startTime),
            endTime: TimeValue.fromJson(json.endTime),
            label: json.label
        });
    }
}

