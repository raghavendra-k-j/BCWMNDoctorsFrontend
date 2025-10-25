import type { JsonObject } from "@/core/types/json";
import { Slot } from "./slot";
import type { TimeValue } from "@/domain/common/models/time-value";

/* 
Class to hold the data and slot of the appointment.
*/

export class AppointmentSlot {
    date: Date;
    slot: Slot;

    get startTime(): TimeValue {
        return this.slot.startTime;
    }

    get endTime(): TimeValue {
        return this.slot.endTime;
    }

    get slotId(): number {
        return this.slot.id;
    }

    constructor({ date, slot }: { date: Date; slot: Slot }) {
        this.date = date;
        this.slot = slot;
    }

    static fromJson(json: JsonObject): AppointmentSlot {
        return new AppointmentSlot({
            date: new Date(json.date),
            slot: Slot.fromJson(json.slot)
        });
    }
}