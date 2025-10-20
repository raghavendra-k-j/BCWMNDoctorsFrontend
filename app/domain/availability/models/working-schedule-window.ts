import type { JsonObject } from "@/core/types/json";
import { TimeValue } from "@/domain/common/models/time-value";

export type WorkingScheduleWindowProps = {
    id: number;
    templateId: number;
    dayOfWeek: number;
    startTime: TimeValue;
    endTime: TimeValue;
};

export class WorkingScheduleWindow {
    public readonly id: number;
    public readonly templateId: number;
    public readonly dayOfWeek: number;
    public readonly startTime: TimeValue;
    public readonly endTime: TimeValue;

    constructor(props: WorkingScheduleWindowProps) {
        this.id = props.id;
        this.templateId = props.templateId;
        this.dayOfWeek = props.dayOfWeek;
        this.startTime = props.startTime;
        this.endTime = props.endTime;
    }

    static fromJson(json: JsonObject): WorkingScheduleWindow {
        return new WorkingScheduleWindow({
            id: json.id,
            templateId: json.templateId,
            dayOfWeek: json.dayOfWeek,
            startTime: TimeValue.from24Format(json.startTime),
            endTime: TimeValue.from24Format(json.endTime),
        });
    }
}