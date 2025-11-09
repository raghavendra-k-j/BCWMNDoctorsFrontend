import { Gender } from "@/domain/common/models/gender";
import { PhoneNumber } from "@/domain/common/models/phone-number";
import { AdminUserStatus } from "@/domain/common/models/admin-user-status";
import { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import type { FacilityId } from "@/domain/common/types/facility-id";
import type { StaffId } from "@/domain/common/types/staff-id";
import type { JsonObject } from "@/core/types/json";
import type { StaffListItemProps } from "./staff-list-item";

export type DoctorItemProps = StaffListItemProps & {
    doctorId: StaffId;
    doctorSpeciality: string;
    doctorQualification: string | null;
    doctorRegistrationNo: string;
    doctorCareerStartDate: string | null;
    doctorYearsOfExperience: number | null;
    doctorCreatedBy: StaffId;
    doctorCreatedAt: Date;
    doctorUpdatedBy: StaffId;
    doctorUpdatedAt: Date;
}

export class DoctorItem {
    public readonly id: StaffId;
    public readonly role: StaffRoleBase;
    public readonly facilityId: FacilityId;
    public readonly firstName: string;
    public readonly lastName: string | null;
    public readonly username: string;
    public readonly email: string;
    public readonly phone: PhoneNumber | null;
    public readonly gender: Gender;
    public readonly profileUrl: string | null;
    public readonly status: AdminUserStatus;
    public readonly doctorId: StaffId;
    public readonly doctorSpeciality: string;
    public readonly doctorQualification: string | null;
    public readonly doctorRegistrationNo: string;
    public readonly doctorCareerStartDate: string | null;
    public readonly doctorYearsOfExperience: number | null;
    public readonly doctorCreatedBy: StaffId;
    public readonly doctorCreatedAt: Date;
    public readonly doctorUpdatedBy: StaffId;
    public readonly doctorUpdatedAt: Date;

    constructor(props: DoctorItemProps) {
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
        this.doctorId = props.doctorId;
        this.doctorSpeciality = props.doctorSpeciality;
        this.doctorQualification = props.doctorQualification;
        this.doctorRegistrationNo = props.doctorRegistrationNo;
        this.doctorCareerStartDate = props.doctorCareerStartDate;
        this.doctorYearsOfExperience = props.doctorYearsOfExperience;
        this.doctorCreatedBy = props.doctorCreatedBy;
        this.doctorCreatedAt = props.doctorCreatedAt;
        this.doctorUpdatedBy = props.doctorUpdatedBy;
        this.doctorUpdatedAt = props.doctorUpdatedAt;
    }

    static fromJson(json: JsonObject): DoctorItem {
        return new DoctorItem({
            id: json.id as StaffId,
            role: StaffRoleBase.fromJson(json.role),
            facilityId: json.facilityId as FacilityId,
            firstName: json.firstName,
            lastName: json.lastName,
            username: json.username,
            email: json.email,
            phone: json.phone ? new PhoneNumber({ number: json.phone }) : null,
            gender: Gender.fromValue(json.gender),
            profileUrl: json.profileUrl,
            status: AdminUserStatus.fromValue(json.status),
            createdBy: json.createdBy as StaffId,
            createdAt: new Date(json.createdAt),
            updatedBy: json.updatedBy as StaffId,
            updatedAt: new Date(json.updatedAt),
            doctorId: json.doctorId as StaffId,
            doctorSpeciality: json.doctorSpeciality,
            doctorQualification: json.doctorQualification,
            doctorRegistrationNo: json.doctorRegistrationNo,
            doctorCareerStartDate: json.doctorCareerStartDate,
            doctorYearsOfExperience: json.doctorYearsOfExperience,
            doctorCreatedBy: json.doctorCreatedBy as StaffId,
            doctorCreatedAt: new Date(json.doctorCreatedAt),
            doctorUpdatedBy: json.doctorUpdatedBy as StaffId,
            doctorUpdatedAt: new Date(json.doctorUpdatedAt)
        });
    }
}