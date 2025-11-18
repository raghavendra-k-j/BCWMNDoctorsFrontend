import type { SlotInfo } from "../models/doctor-slot";

export function formatSlotTimeFromSlotInfo(slot: SlotInfo): string {
    const startDate = slot.startsAt;
    const hours = startDate.getHours();
    const minutes = startDate.getMinutes();
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`;
}