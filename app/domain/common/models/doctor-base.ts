import type { JsonObject } from "@/core/types/json";
import type { StaffId } from "@/domain/common/types/staff-id";


/* 
Class to hold the basic information of a doctor.
Usually used in screens where minimal doctor info is required.
*/


type DoctorBaseProps = {
    id: StaffId;
    firstName: string;
    lastName: string | null;
    photoUrl: string | null;
    email: string;
}

export class DoctorBase {
    public readonly id: StaffId;
    public readonly firstName: string;
    public readonly lastName: string | null;
    public readonly photoUrl: string | null;
    public readonly email: string;

    constructor({ id, firstName, lastName, photoUrl, email }: DoctorBaseProps) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.photoUrl = photoUrl;
        this.email = email;
    }

    get fullName(): string {
        return `${this.firstName} ${this.lastName}`;
    }

    static fromJson(json: JsonObject): DoctorBase {
        return new DoctorBase({
            id: json.id as StaffId,
            firstName: json.firstName,
            lastName: json.lastName,
            photoUrl: json.photoUrl,
            email: json.email,
        });
    }
}