import type { DoctorWithSlots, SlotItem } from "@/domain/appointment/models/doctor-slot";

export interface SelectedSlot {
    item: DoctorWithSlots;
    slot: SlotItem;
}