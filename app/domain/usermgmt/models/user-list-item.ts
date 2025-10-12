import { Gender } from "@/domain/common/models/gender";
import { PhoneNumber } from "@/domain/common/models/phone-number";
import { UserActiveStatus } from "@/domain/common/models/user-active-status";
import { UserRoleBase } from "@/domain/common/models/user-role-base";
import type { FacilityId } from "@/domain/common/types/facility-id";
import type { UserId } from "@/domain/common/types/user-id";
import type { JsonObject } from "@/core/types/json";

export type UserListItemProps = {
    id: UserId;
    role: UserRoleBase;
    facilityId: FacilityId;
    firstName: string;
    lastName: string | null;
    username: string;
    email: string;
    phone: PhoneNumber | null;
    gender: Gender;
    profileUrl: string | null;
    status: UserActiveStatus;
    createdBy: UserId;
    createdAt: Date;
    updatedBy: UserId;
    updatedAt: Date;
}

export class UserListItem {
    public readonly id: UserId;
    public readonly role: UserRoleBase;
    public readonly facilityId: FacilityId;
    public readonly firstName: string;
    public readonly lastName: string | null;
    public readonly username: string;
    public readonly email: string;
    public readonly phone: PhoneNumber | null;
    public readonly gender: Gender;
    public readonly profileUrl: string | null;
    public readonly status: UserActiveStatus;
    public readonly createdBy: UserId;
    public readonly createdAt: Date;
    public readonly updatedBy: UserId;
    public readonly updatedAt: Date;

    constructor(props: UserListItemProps) {
        this.id = props.id;
        this.role = props.role;
        this.facilityId = props.facilityId;
        this.firstName = props.firstName;
        this.lastName = props.lastName;
        this.username = props.username;
        this.email = props.email;
        this.phone = props.phone;
        this.gender = props.gender;
        this.profileUrl = props.profileUrl;
        this.status = props.status;
        this.createdBy = props.createdBy;
        this.createdAt = props.createdAt;
        this.updatedBy = props.updatedBy;
        this.updatedAt = props.updatedAt;
    }

    get fullName(): string {
        return this.lastName ? `${this.firstName} ${this.lastName}` : this.firstName;
    }

    static fromJson(json: JsonObject): UserListItem {
        return new UserListItem({
            id: json.id as UserId,
            role: UserRoleBase.fromJson(json.role),
            facilityId: json.facilityId as FacilityId,
            firstName: json.firstName,
            lastName: json.lastName,
            username: json.username,
            email: json.email,
            phone: json.phone ? new PhoneNumber({ number: json.phone }) : null,
            gender: Gender.fromValue(json.gender),
            profileUrl: json.profileUrl,
            status: UserActiveStatus.fromValue(json.status),
            createdBy: json.createdBy as UserId,
            createdAt: new Date(json.createdAt),
            updatedBy: json.updatedBy as UserId,
            updatedAt: new Date(json.updatedAt)
        });
    }
}