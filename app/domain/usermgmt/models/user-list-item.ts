import { Gender } from "@/domain/common/models/gender";
import { PhoneNumber } from "@/domain/common/models/phone-number";
import { UserActiveStatus } from "@/domain/common/models/user-active-status";
import { UserRoleBase } from "@/domain/common/models/user-role-base";
import type { UserId } from "@/domain/common/types/user-id";
import type { JsonObject } from "@/core/types/json";
import { DoctorDetails } from "./user-detail";

export type UserListItemProps = {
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
    createdAt: Date;
}

export class UserListItem {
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
    public readonly createdAt: Date;

    constructor(props: UserListItemProps) {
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
        this.createdAt = props.createdAt;
    }

    get fullName(): string {
        return this.lastName ? `${this.firstName} ${this.lastName}` : this.firstName;
    }

    static fromJson(json: JsonObject): UserListItem {
        return new UserListItem({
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
            createdAt: new Date(json.createdAt),
        });
    }
}