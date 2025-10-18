import type { JsonObject } from "@/core/types/json";
import { Slot } from "./slot";

export class AppointmentSlot {
    date: Date;
    slot: Slot;

    constructor({ date, slot }: { date: Date; slot: Slot }) {
        this.date = date;
        this.slot = slot;
    }

    static fromJson(json: JsonObject): AppointmentSlot {
        return new AppointmentSlot({
            date: new Date(json.date as string),
            slot: Slot.fromJson(json.slot as JsonObject)
        });
    }
}