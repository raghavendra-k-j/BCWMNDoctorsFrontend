import { Gender } from "@/domain/common/models/gender";
import { PhoneNumber } from "@/domain/common/models/phone-number";
import { UserActiveStatus } from "@/domain/common/models/user-active-status";
import { UserRoleBase } from "@/domain/common/models/user-role-base";
import type { UserId } from "@/domain/common/types/user-id";
import type { JsonObject } from "@/core/types/json";
import { calculateAge } from "@/domain/common/utils/calender-util";

export type UserDetailsProps = {
    id: UserId;
    status: UserActiveStatus;
    role: UserRoleBase;
    firstName: string;
    lastName: string | null;
    username: string;
    email: string;
    phone: PhoneNumber | null;
    gender: Gender;
    profileUrl: string | null;
    doctorDetails: DoctorDetails | null;
    statusReason: string | null;
    statusUpdatedAt: Date | null;
    createdAt: Date;
    updatedBy: UserId;
    updatedAt: Date;
}

export type DoctorDetailsProps = {
    qualification: string;
    speciality: string;
    registrationNo: string;
    careerStartDate: Date;
}

export class DoctorDetails {
    public readonly qualification: string;
    public readonly speciality: string;
    public readonly registrationNo: string;
    public readonly careerStartDate: Date;

    constructor(props: DoctorDetailsProps) {
        this.qualification = props.qualification;
        this.speciality = props.speciality;
        this.registrationNo = props.registrationNo;
        this.careerStartDate = props.careerStartDate;
    }

    get yearsOfExperience(): number {
        return calculateAge(this.careerStartDate);
    }

    static fromJson(json: JsonObject): DoctorDetails {
        return new DoctorDetails({
            qualification: json.qualification,
            speciality: json.speciality,
            registrationNo: json.registrationNo,
            careerStartDate: new Date(json.careerStartDate),
        });
    }
}


export class UserDetails {
    public readonly id: UserId;
    public readonly status: UserActiveStatus;
    public readonly role: UserRoleBase;
    public readonly firstName: string;
    public readonly lastName: string | null;
    public readonly username: string;
    public readonly email: string;
    public readonly phone: PhoneNumber | null;
    public readonly gender: Gender;
    public readonly profileUrl: string | null;
    public readonly doctorDetails: DoctorDetails | null = null;
    public readonly statusReason: string | null;
    public readonly statusUpdatedAt: Date | null;
    public readonly createdAt: Date;
    public readonly updatedBy: UserId;
    public readonly updatedAt: Date;

    constructor(props: UserDetailsProps) {
        this.id = props.id;
        this.status = props.status;
        this.role = props.role;
        this.firstName = props.firstName;
        this.lastName = props.lastName;
        this.username = props.username;
        this.email = props.email;
        this.phone = props.phone;
        this.gender = props.gender;
        this.profileUrl = props.profileUrl;
        this.doctorDetails = props.doctorDetails;
        this.statusReason = props.statusReason;
        this.statusUpdatedAt = props.statusUpdatedAt;
        this.createdAt = props.createdAt;
        this.updatedBy = props.updatedBy;
        this.updatedAt = props.updatedAt;
    }

    static fromJson(json: JsonObject): UserDetails {
        return new UserDetails({
            id: json.id as UserId,
            status: UserActiveStatus.fromValue(json.status),
            role: UserRoleBase.fromJson(json.role),
            firstName: json.firstName,
            lastName: json.lastName,
            username: json.username,
            email: json.email,
            phone: json.phone ? new PhoneNumber({ number: json.phone }) : null,
            gender: Gender.fromValue(json.gender),
            profileUrl: json.profileUrl,
            doctorDetails: json.doctorDetail ? DoctorDetails.fromJson(json.doctorDetail) : null,
            statusReason: json.statusReason,
            statusUpdatedAt: json.statusUpdatedAt ? new Date(json.statusUpdatedAt) : null,
            createdAt: new Date(json.createdAt),
            updatedBy: (json.updatedBy as UserId) || 1 as UserId,
            updatedAt: json.updatedAt ? new Date(json.updatedAt) : new Date(),
        });
    }

    get fullName(): string {
        return this.lastName ? `${this.firstName} ${this.lastName}` : this.firstName;
    }
}