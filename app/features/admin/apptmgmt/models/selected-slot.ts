import type { DoctorInfo, SlotInfo } from "@/domain/appt/models/doctor-slot";


export type SelectedSlot = {
    slot: SlotInfo;
    doctor: DoctorInfo;
}