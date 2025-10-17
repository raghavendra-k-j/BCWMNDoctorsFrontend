import type { JsonObject } from "@/core/types/json";
import { PhoneNumber } from "@/domain/common/models/phone-number";
import type { FacilityId } from "@/domain/common/types/facility-id";
import type { PatientId } from "@/domain/common/types/patient-id";

export type PatientLookupItemProps = {
    id: PatientId;
    facilityId: FacilityId;
    fullName: string;
    dateOfBirth: Date | null;
    phone: PhoneNumber | null;
    email: string | null;
    address: string | null;
}

export class PatientLookupItem {

    id: PatientId;
    facilityId: FacilityId;
    fullName: string;
    dateOfBirth: Date | null;
    phone: PhoneNumber | null;
    email: string | null;
    address: string | null;

    constructor({
        id,
        facilityId,
        fullName,
        dateOfBirth,
        phone,
        email,
        address
    }: PatientLookupItemProps) {
        this.id = id;
        this.facilityId = facilityId;
        this.fullName = fullName;
        this.dateOfBirth = dateOfBirth;
        this.phone = phone;
        this.email = email;
        this.address = address;
    }

    static fromJson(json: JsonObject): PatientLookupItem {
        return new PatientLookupItem({
            id: json.id as PatientId,
            facilityId: json.facilityId as FacilityId,
            fullName: json.fullName,
            dateOfBirth: json.dateOfBirth ? new Date(json.dateOfBirth) : null,
            phone: json.phone ? new PhoneNumber({ number: json.phone }) : null,
            email: json.email,
            address: json.address,
        });
    }

}