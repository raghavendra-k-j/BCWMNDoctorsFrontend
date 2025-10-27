import type { JsonObject } from "@/core/types/json";
import type { Gender } from "@/domain/common/models/gender";

export class CreateUserReq {
    public readonly firstName: string;
    public readonly lastName: string;
    public readonly username: string;
    public readonly email: string;
    public readonly mobile: string;
    public readonly gender: Gender;
    public readonly roleId: number;
    public readonly password: string;
    public readonly speciality: string | null;
    public readonly qualification: string | null;
    public readonly registrationNo: string | null;
    public readonly careerStartDate: string | null;

    constructor({
        firstName,
        lastName,
        username,
        email,
        mobile,
        gender,
        roleId,
        password,
        speciality,
        qualification,
        registrationNo,
        careerStartDate
    }: {
        firstName: string;
        lastName: string;
        username: string;
        email: string;
        mobile: string;
        gender: Gender;
        roleId: number;
        password: string;
        speciality: string | null;
        qualification: string | null;
        registrationNo: string | null;
        careerStartDate: string | null;
    }) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.username = username;
        this.email = email;
        this.mobile = mobile;
        this.gender = gender;
        this.roleId = roleId;
        this.password = password;
        this.speciality = speciality;
        this.qualification = qualification;
        this.registrationNo = registrationNo;
        this.careerStartDate = careerStartDate;
    }

    toJson(): JsonObject {
        return {
            firstName: this.firstName,
            lastName: this.lastName,
            username: this.username,
            email: this.email,
            mobile: this.mobile,
            gender: this.gender.value,
            roleId: this.roleId,
            password: this.password,
            speciality: this.speciality,
            qualification: this.qualification,
            registrationNo: this.registrationNo,
            careerStartDate: this.careerStartDate
        };
    }
}
