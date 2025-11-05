import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { PhoneNumber } from "@/domain/common/models/phone-number";
import type { FacilityId } from "@/domain/common/types/facility-id";
import type { PatientId } from "@/domain/common/types/patient-id";

export type PatientDetailProps = {
    id: PatientId;
    facilityId: FacilityId;
    fullName: string;
    dateOfBirth: Date | null;
    phone: PhoneNumber | null;
    email: string | null;
    address: string | null;

    emergencyContactPhone: PhoneNumber | null;
    emergencyContactName: string | null;
    emergencyContactRelationship: string | null;

    creator: StaffActor;
    createdAt: Date;
    updater: StaffActor;
    updatedAt: Date;
}

export class PatientDetail {

    id: PatientId;
    facilityId: FacilityId;
    fullName: string;
    dateOfBirth: Date | null;
    phone: PhoneNumber | null;
    email: string | null;
    address: string | null;
    emergencyContactPhone: PhoneNumber | null;
    emergencyContactName: string | null;
    emergencyContactRelationship: string | null;
    creator: StaffActor;
    createdAt: Date;
    updater: StaffActor;
    updatedAt: Date;

    constructor({
        id,
        facilityId,
        fullName,
        dateOfBirth,
        phone,
        email,
        address,
        emergencyContactPhone,
        emergencyContactName,
        emergencyContactRelationship,
        creator,
        createdAt,
        updater,
        updatedAt
    }: PatientDetailProps) {
        this.id = id;
        this.facilityId = facilityId;
        this.fullName = fullName;
        this.dateOfBirth = dateOfBirth;
        this.phone = phone;
        this.email = email;
        this.address = address;
        this.emergencyContactPhone = emergencyContactPhone;
        this.emergencyContactName = emergencyContactName;
        this.emergencyContactRelationship = emergencyContactRelationship;
        this.creator = creator;
        this.createdAt = createdAt;
        this.updater = updater;
        this.updatedAt = updatedAt;
    }

    static fromJson(json: JsonObject): PatientDetail {
        return new PatientDetail({
            id: json.id as PatientId,
            facilityId: json.facilityId as FacilityId,
            fullName: json.fullName,
            dateOfBirth: json.dateOfBirth ? new Date(json.dateOfBirth) : null,
            phone: json.phone ? new PhoneNumber({ number: json.phone }) : null,
            email: json.email,
            address: json.address,
            emergencyContactPhone: json.emergencyContactPhone ? new PhoneNumber({ number: json.emergencyContactPhone }) : null,
            emergencyContactName: json.emergencyContactName,
            emergencyContactRelationship: json.emergencyContactRelationship,
            creator: StaffActor.fromJson(json.creator as JsonObject),
            createdAt: new Date(json.createdAt),
            updater: StaffActor.fromJson(json.updater as JsonObject),
            updatedAt: new Date(json.updatedAt),
        });
    }

}

