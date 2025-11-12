import type { JsonObject } from "@/core/types/json";

export type DoctorDetailsProps = {
    speciality: string | null;
    qualification: string | null;
    registrationNo: string | null;
    registrationCertificateUrl: string | null;
    careerStartDate: Date | null;
    yearsOfExperience: number | null;
    digitalSignatureUrl: string | null;
}

export class DoctorDetails {
    public readonly speciality: string | null;
    public readonly qualification: string | null;
    public readonly registrationNo: string | null;
    public readonly registrationCertificateUrl: string | null;
    public readonly careerStartDate: Date | null;
    public readonly yearsOfExperience: number | null;
    public readonly digitalSignatureUrl: string | null;

    constructor(props: DoctorDetailsProps) {
        this.speciality = props.speciality;
        this.qualification = props.qualification;
        this.registrationNo = props.registrationNo;
        this.registrationCertificateUrl = props.registrationCertificateUrl;
        this.careerStartDate = props.careerStartDate;
        this.yearsOfExperience = props.yearsOfExperience;
        this.digitalSignatureUrl = props.digitalSignatureUrl;
    }

    static fromJson(json: JsonObject): DoctorDetails {
        return new DoctorDetails({
            speciality: json.speciality,
            qualification: json.qualification,
            registrationNo: json.registrationNo,
            registrationCertificateUrl: json.registrationCertificateUrl,
            careerStartDate: json.careerStartDate ? new Date(json.careerStartDate) : null,
            yearsOfExperience: json.yearsOfExperience,
            digitalSignatureUrl: json.digitalSignatureUrl,
        });
    }
}