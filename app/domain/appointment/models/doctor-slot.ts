import type { JsonObject } from "@/core/types/json";
import { TimeValue } from "@/domain/common/models/time-value";
import type { StaffId } from "@/domain/common/types/staff-id";
import { Amount } from "@/domain/payments/models/amount";

export class DoctorInfo {
    public readonly id: StaffId;
    public readonly firstName: string;
    public readonly lastName: string | null;
    public readonly specialization: string;
    public readonly experience: number;
    public readonly photoUrl: string | null;
    public readonly consultationFee: Amount;

    constructor({ id, firstName, lastName, specialization, experience, photoUrl, consultationFee }: { id: StaffId; firstName: string; lastName: string | null; specialization: string; experience: number; photoUrl: string | null; consultationFee: Amount; }) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.specialization = specialization;
        this.experience = experience;
        this.photoUrl = photoUrl;
        this.consultationFee = consultationFee;
    }

    get fullName(): string {
        return this.lastName ? `${this.firstName} ${this.lastName}` : this.firstName;
    }


    static fromJson(json: JsonObject): DoctorInfo {
        return new DoctorInfo({
            id: json.id as StaffId,
            firstName: json.firstName,
            lastName: json.lastName,
            specialization: json.specialization,
            experience: json.experience,
            photoUrl: json.photoUrl,
            consultationFee: Amount.fromValue(json.consultationFee),
        });
    }
}

export class SlotItem {
    public readonly id: number;
    public readonly startTime: TimeValue;
    public readonly endTime: TimeValue;

    constructor({ id, startTime, endTime }: { id: number; startTime: TimeValue; endTime: TimeValue; }) {
        this.id = id;
        this.startTime = startTime;
        this.endTime = endTime;
    }

    static fromJson(json: JsonObject): SlotItem {
        return new SlotItem({
            id: json.id as number,
            startTime: TimeValue.from24Format(json.startTime),
            endTime: TimeValue.from24Format(json.endTime),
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
            const key = `${doctorSlot.doctor.fullName}-${doctorSlot.doctor.specialization}`;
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

    static fromJson(json: JsonObject): DoctorWithSlots {
        return new DoctorWithSlots({
            doctor: DoctorInfo.fromJson(json.doctor),
            slots: (json.slots as JsonObject[]).map(SlotItem.fromJson)
        });
    }
}