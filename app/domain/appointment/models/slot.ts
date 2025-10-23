import type { JsonObject } from "@/core/types/json";
import { TimeValue } from "@/domain/common/models/time-value";

type SlotProps = {
    id: number;
    startTime: TimeValue;
    endTime: TimeValue;
}

export class Slot {
    public readonly id: number;
    public readonly startTime: TimeValue;
    public readonly endTime: TimeValue;

    constructor(props: SlotProps) {
        this.id = props.id;
        this.startTime = props.startTime;
        this.endTime = props.endTime;
    }

    static fromJson(json: JsonObject): Slot {
        return new Slot({
            id: json.id,
            startTime: TimeValue.from24Format(json.startTime),
            endTime: TimeValue.from24Format(json.endTime),
        });
    }
}
