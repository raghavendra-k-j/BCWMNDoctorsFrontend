import type { JsonObject } from "@/core/types/json";
import { PhoneNumber } from "@/domain/common/models/phone-number";
import type { PatientId } from "@/domain/common/types/patient-id";

export type PatientListItemProps = {
    id: PatientId;
    fullName: string;
    dateOfBirth: Date | null;
    phone: PhoneNumber | null;
    email: string | null;
    numberOfVisits: number;
    createdAt: Date;
}

export class PatientListItem {

    public readonly id: PatientId;
    public readonly fullName: string;
    public readonly dateOfBirth: Date | null;
    public readonly phone: PhoneNumber | null;
    public readonly email: string | null;
    public readonly numberOfVisits: number;
    public readonly createdAt: Date;
    public readonly profileUrl: undefined;

    constructor({
        id,
        fullName,
        dateOfBirth,
        phone,
        email,
        numberOfVisits,
        createdAt
    }: PatientListItemProps) {
        this.id = id;
        this.fullName = fullName;
        this.dateOfBirth = dateOfBirth;
        this.phone = phone;
        this.email = email;
        this.numberOfVisits = numberOfVisits;
        this.createdAt = createdAt;
    }

    static fromJson(json: JsonObject): PatientListItem {
        return new PatientListItem({
            id: json.id as PatientId,
            fullName: json.fullName,
            dateOfBirth: json.dateOfBirth ? new Date(json.dateOfBirth) : null,
            phone: json.phone ? new PhoneNumber({ number: json.phone }) : null,
            email: json.email,
            numberOfVisits: json.numberOfVisits,
            createdAt: new Date(json.createdAt),
        });
    }

}