import type { JsonObject } from "@/core/types/json";
import type { Time } from "@/domain/common/types/time";

export class DoctorInfo {
    public readonly id: string;
    public readonly name: string;
    public readonly specialization: string;
    public readonly experience: number;
    public readonly profilePhoto: string | null;
    public readonly consultationFee: number;

    constructor({ id, name, specialization, experience, profilePhoto, consultationFee }: { id: string; name: string; specialization: string; experience: number; profilePhoto: string | null; consultationFee: number; }) {
        this.id = id;
        this.name = name;
        this.specialization = specialization;
        this.experience = experience;
        this.profilePhoto = profilePhoto;
        this.consultationFee = consultationFee;
    }

    static fromJson(json: JsonObject): DoctorInfo {
        return new DoctorInfo({
            id: json.id,
            name: json.name,
            specialization: json.specialization,
            experience: json.experience,
            profilePhoto: json.profilePhoto,
            consultationFee: json.consultationFee,
        });
    }
}

export class SlotItem {
    public readonly id: number;
    public readonly startTime: Time;
    public readonly endTime: Time;

    constructor({ id, startTime, endTime }: { id: number; startTime: Time; endTime: Time; }) {
        this.id = id;
        this.startTime = startTime;
        this.endTime = endTime;
    }

    static fromJson(json: JsonObject): SlotItem {
        return new SlotItem({
            id: json.id as number,
            startTime: json.startTime as Time,
            endTime: json.endTime as Time,
        });
    }
}

export class DoctorSlot {
    public readonly doctor: DoctorInfo;
    public readonly slot: SlotItem;

    constructor({ doctor, slot }: { doctor: DoctorInfo; slot: SlotItem; }) {
        this.doctor = doctor;
        this.slot = slot;
    }

    static fromJson(json: JsonObject): DoctorSlot {
        return new DoctorSlot({
            doctor: DoctorInfo.fromJson(json.doctor),
            slot: SlotItem.fromJson(json.slot),
        });
    }
}

export class DoctorWithSlots {
    public readonly doctor: DoctorInfo;
    public readonly slots: SlotItem[];

    constructor({ doctor, slots }: { doctor: DoctorInfo; slots: SlotItem[]; }) {
        this.doctor = doctor;
        this.slots = slots;
    }

    static fromDoctorSlots(doctorSlots: DoctorSlot[]): DoctorWithSlots[] {
        const doctorMap = new Map<string, { doctor: DoctorInfo; slots: SlotItem[] }>();

        doctorSlots.forEach(doctorSlot => {
            const key = `${doctorSlot.doctor.name}-${doctorSlot.doctor.specialization}`;
            const existing = doctorMap.get(key);

            if (existing) {
                existing.slots.push(doctorSlot.slot);
            } else {
                doctorMap.set(key, {
                    doctor: doctorSlot.doctor,
                    slots: [doctorSlot.slot]
                });
            }
        });

        return Array.from(doctorMap.values()).map(({ doctor, slots }) =>
            new DoctorWithSlots({ doctor, slots })
        );
    }
}