import type { JsonObject } from "@/core/types/json";

export type ApptDoctorInfoProps = {
    doctorId: string;
    firstName: string;
    lastName: string | null;
    profilePictureUrl: string | null;
    showProfilePicture: boolean;
    email: string | null;
    phone: string | null;
    speciality: string;
};

export class ApptDoctorInfo {
    public readonly doctorId: string;
    public readonly firstName: string;
    public readonly lastName: string | null;
    public readonly profilePictureUrl: string | null;
    public readonly showProfilePicture: boolean;
    public readonly email: string | null;
    public readonly phone: string | null;
    public readonly speciality: string;

    constructor(props: ApptDoctorInfoProps) {
        this.doctorId = props.doctorId;
        this.firstName = props.firstName;
        this.lastName = props.lastName;
        this.profilePictureUrl = props.profilePictureUrl;
        this.showProfilePicture = props.showProfilePicture;
        this.email = props.email;
        this.phone = props.phone;
        this.speciality = props.speciality;
    }

    static fromJson(json: JsonObject): ApptDoctorInfo {
        return new ApptDoctorInfo({
            doctorId: json.doctorId,
            firstName: json.firstName,
            lastName: json.lastName,
            profilePictureUrl: json.profilePictureUrl,
            showProfilePicture: json.showProfilePicture,
            email: json.email,
            phone: json.phone,
            speciality: json.speciality,
        });
    }

    toJson(): JsonObject {
        return {
            doctorId: this.doctorId,
            firstName: this.firstName,
            lastName: this.lastName,
            profilePictureUrl: this.profilePictureUrl,
            showProfilePicture: this.showProfilePicture,
            email: this.email,
            phone: this.phone,
            speciality: this.speciality,
        };
    }
}