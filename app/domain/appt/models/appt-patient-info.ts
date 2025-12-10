import type { JsonObject } from "@/core/types/json";

export type ApptPatientInfoProps = {
    patientId: string;
    hospitalNo: string | null;
    name: string;
    profilePictureUrl: string | null;
    phone: string;
    email: string;
};

export class ApptPatientInfo {
    public readonly patientId: string;
    public readonly hospitalNo: string | null;
    public readonly name: string;
    public readonly profilePictureUrl: string | null;
    public readonly phone: string;
    public readonly email: string;

    constructor(props: ApptPatientInfoProps) {
        this.patientId = props.patientId;
        this.hospitalNo = props.hospitalNo;
        this.name = props.name;
        this.profilePictureUrl = props.profilePictureUrl;
        this.phone = props.phone;
        this.email = props.email;
    }

    static fromJson(json: JsonObject): ApptPatientInfo {
        return new ApptPatientInfo({
            patientId: json.patientId,
            hospitalNo: json.hospitalNo,
            name: json.name,
            profilePictureUrl: json.profilePictureUrl,
            phone: json.phone,
            email: json.email,
        });
    }

    toJson(): JsonObject {
        return {
            patientId: this.patientId,
            hospitalNo: this.hospitalNo,
            name: this.name,
            profilePictureUrl: this.profilePictureUrl,
            phone: this.phone,
            email: this.email,
        };
    }
}