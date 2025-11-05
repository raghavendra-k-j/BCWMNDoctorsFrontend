import { StaffActor } from "@/domain/common/models/staff-actor";
import type { JsonObject } from "@/core/types/json";

export type DoctorDetailsProps = {
    speciality: string | null;
    qualification: string | null;
    registrationNo: string | null;
    registrationCertificateUrl: string | null;
    careerStartDate: Date | null;
    joinDate: Date | null;
    yearsOfExperience: number | null;
    digitalSignatureUrl: string | null;
    createdAt: Date | null;
    updatedAt: Date | null;
    creator: StaffActor | null;
    updater: StaffActor | null;
}

export class DoctorDetails {
    public readonly speciality: string | null;
    public readonly qualification: string | null;
    public readonly registrationNo: string | null;
    public readonly registrationCertificateUrl: string | null;
    public readonly careerStartDate: Date | null;
    public readonly joinDate: Date | null;
    public readonly yearsOfExperience: number | null;
    public readonly digitalSignatureUrl: string | null;
    public readonly createdAt: Date | null;
    public readonly updatedAt: Date | null;
    public readonly creator: StaffActor | null;
    public readonly updater: StaffActor | null;

    constructor(props: DoctorDetailsProps) {
        this.speciality = props.speciality;
        this.qualification = props.qualification;
        this.registrationNo = props.registrationNo;
        this.registrationCertificateUrl = props.registrationCertificateUrl;
        this.careerStartDate = props.careerStartDate;
        this.joinDate = props.joinDate;
        this.yearsOfExperience = props.yearsOfExperience;
        this.digitalSignatureUrl = props.digitalSignatureUrl;
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
        this.creator = props.creator;
        this.updater = props.updater;
    }

    static fromJson(json: JsonObject): DoctorDetails {
        return new DoctorDetails({
            speciality: json.speciality,
            qualification: json.qualification,
            registrationNo: json.registrationNo,
            registrationCertificateUrl: json.registrationCertificateUrl,
            careerStartDate: json.careerStartDate ? new Date(json.careerStartDate) : null,
            joinDate: json.joinDate ? new Date(json.joinDate) : null,
            yearsOfExperience: json.yearsOfExperience,
            digitalSignatureUrl: json.digitalSignatureUrl,
            createdAt: json.createdAt ? new Date(json.createdAt) : null,
            updatedAt: json.updatedAt ? new Date(json.updatedAt) : null,
            creator: json.creator ? StaffActor.fromJson(json.creator) : null,
            updater: json.updater ? StaffActor.fromJson(json.updater) : null,
        });
    }
}