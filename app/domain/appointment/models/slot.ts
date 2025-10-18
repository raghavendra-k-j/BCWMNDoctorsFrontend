import type { JsonObject } from "@/core/types/json";
import type { Time } from "@/domain/common/types/time";

export class Slot {
    id: number;
    startTime: Time;
    endTime: Time;

    constructor({ id, startTime, endTime }: { id: number; startTime: Time; endTime: Time }) {
        this.id = id;
        this.startTime = startTime;
        this.endTime = endTime;
    }

    static fromJson(json: JsonObject): Slot {
        return new Slot(
            { 
                id: json.id as number,
                startTime: { hours: json.startTime.hours, minutes: json.startTime.minutes },
                endTime: { hours: json.endTime.hours, minutes: json.endTime.minutes }
            }
        );
    }
}
