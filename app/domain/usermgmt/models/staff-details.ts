import type { JsonObject } from "@/core/types/json";
import { Gender } from "@/domain/common/models/gender";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import { DoctorDetails } from "./doctor-details";
import { formatFullName } from "@/core/utils/name";
import type { StaffId } from "@/domain/common/types/staff-id";

export type StaffDetailsProps = {
    id: StaffId;
    code: string;
    facilityId: number;
    branchId: number;
    role: StaffRoleBase;
    uid: string;
    username: string;
    firstName: string;
    lastName: string | null;
    email: string;
    phone: string | null;
    gender: Gender;
    profilePictureUrl: string | null;
    showProfilePicture: boolean;
    userTacAccept: boolean;
    isActive: boolean;
    activatedAt: Date;
    inactivatedAt: Date | null;
    inactivatedReason: string | null;
    createdAt: Date;
    creator: StaffActor | null;
    updatedAt: Date | null;
    updater: StaffActor | null;
    doctorDetails: DoctorDetails | null;
}

export class StaffDetails {
    public readonly id: StaffId;
    public readonly code: string;
    public readonly facilityId: number;
    public readonly branchId: number;
    public readonly role: StaffRoleBase;
    public readonly uid: string;
    public readonly username: string;
    public readonly firstName: string;
    public readonly lastName: string | null;
    public readonly email: string;
    public readonly phone: string | null;
    public readonly gender: Gender;
    public readonly profilePictureUrl: string | null;
    public readonly showProfilePicture: boolean;
    public readonly userTacAccept: boolean;
    public readonly isActive: boolean;
    public readonly activatedAt: Date;
    public readonly inactivatedAt: Date | null;
    public readonly inactivatedReason: string | null;
    public readonly createdAt: Date;
    public readonly creator: StaffActor | null;
    public readonly updatedAt: Date | null;
    public readonly updater: StaffActor | null;
    public readonly doctorDetails: DoctorDetails | null;

    constructor(props: StaffDetailsProps) {
        this.id = props.id;
        this.code = props.code;
        this.facilityId = props.facilityId;
        this.branchId = props.branchId;
        this.role = props.role;
        this.uid = props.uid;
        this.username = props.username;
        this.firstName = props.firstName;
        this.lastName = props.lastName;
        this.email = props.email;
        this.phone = props.phone;
        this.gender = props.gender;
        this.profilePictureUrl = props.profilePictureUrl;
        this.showProfilePicture = props.showProfilePicture;
        this.userTacAccept = props.userTacAccept;
        this.isActive = props.isActive;
        this.activatedAt = props.activatedAt;
        this.inactivatedAt = props.inactivatedAt;
        this.inactivatedReason = props.inactivatedReason;
        this.createdAt = props.createdAt;
        this.creator = props.creator;
        this.updatedAt = props.updatedAt;
        this.updater = props.updater;
        this.doctorDetails = props.doctorDetails;
    }

    static fromJson(json: JsonObject): StaffDetails {
        return new StaffDetails({
            id: json.id,
            code: json.code,
            facilityId: json.facilityId,
            branchId: json.branchId,
            role: StaffRoleBase.fromJson(json.role),
            uid: json.uid,
            username: json.username,
            firstName: json.firstName,
            lastName: json.lastName,
            email: json.email,
            phone: json.phone,
            gender: Gender.fromValue(json.gender),
            profilePictureUrl: json.profilePictureUrl,
            showProfilePicture: json.showProfilePicture,
            userTacAccept: json.userTacAccept,
            isActive: json.isActive,
            activatedAt: new Date(json.activatedAt),
            inactivatedAt: json.inactivatedAt ? new Date(json.inactivatedAt) : null,
            inactivatedReason: json.inactivatedReason,
            createdAt: new Date(json.createdAt),
            creator: json.creator ? StaffActor.fromJson(json.creator) : null,
            updatedAt: json.updatedAt ? new Date(json.updatedAt) : null,
            updater: json.updater ? StaffActor.fromJson(json.updater) : null,
            doctorDetails: json.doctorDetails ? DoctorDetails.fromJson(json.doctorDetails) : null,
        });
    }

    get fullName(): string {
        return formatFullName(this.firstName, this.lastName);
    }
}