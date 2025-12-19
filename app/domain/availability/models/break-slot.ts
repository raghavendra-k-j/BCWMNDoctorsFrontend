import type { JsonObject } from "@/core/types/json";
import { DayOfWeek } from "@/domain/common/models/day-of-week";
import { BreakSlotItem } from "./break-slot-item";

export class BreakSlot {
    public readonly id: number;
    public readonly dayOfWeek: DayOfWeek;
    public readonly slots: BreakSlotItem[];

    public get totalDurationInMinutes(): number {
        return this.slots.reduce((total, slot) => total + slot.durationInMinutes, 0);
    }


    constructor({ id, dayOfWeek, slots }: { id: number; dayOfWeek: DayOfWeek; slots: BreakSlotItem[]; }) {
        this.id = id;
        this.dayOfWeek = dayOfWeek;
        this.slots = slots;
    }

    static fromJson(json: JsonObject): BreakSlot {
        return new BreakSlot({
            id: json.id,
            dayOfWeek: DayOfWeek.fromValue(json.dayOfWeek),
            //slots: json.slots.map((slot: JsonObject) => BreakSlotItem.fromJson(slot))
            slots: (json.breakSlots ?? []).map((slot: JsonObject) => BreakSlotItem.fromJson(slot))
        });
    }
}
