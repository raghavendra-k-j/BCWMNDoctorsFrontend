import type { JsonObject } from "@/core/types/json";
import type { Gender } from "@/domain/common/models/gender";
import { PhoneNumber } from "@/domain/common/models/phone-number";
import type { UserId } from "@/domain/common/types/user-id";

export class UpsertUserReq {
    public readonly userId: UserId | null;
    public readonly firstName: string;
    public readonly lastName: string | null;
    public readonly username: string;
    public readonly email: string;
    public readonly phone: PhoneNumber | null;
    public readonly gender: Gender;
    public readonly roleId: number;
    public readonly password: string | null;
    public readonly speciality: string | null;
    public readonly qualification: string | null;
    public readonly registrationNo: string | null;
    public readonly careerStartDate: Date | null;

    constructor({
        userId,
        firstName,
        lastName,
        username,
        email,
        phone,
        gender,
        roleId,
        password,
        speciality,
        qualification,
        registrationNo,
        careerStartDate
    }: {
        userId: UserId | null;
        firstName: string;
        lastName: string | null;
        username: string;
        email: string;
        phone: PhoneNumber | null;
        gender: Gender;
        roleId: number;
        password: string | null;
        speciality: string | null;
        qualification: string | null;
        registrationNo: string | null;
        careerStartDate: Date | null;
    }) {
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.username = username;
        this.email = email;
        this.phone = phone;
        this.gender = gender;
        this.roleId = roleId;
        this.password = password;
        this.speciality = speciality;
        this.qualification = qualification;
        this.registrationNo = registrationNo;
        this.careerStartDate = careerStartDate;
    }

    toJson(): JsonObject {
        const json: JsonObject = {
            firstName: this.firstName,
            lastName: this.lastName,
            username: this.username,
            email: this.email,
            phone: this.phone ? this.phone.value : null,
            gender: this.gender.value,
            roleId: this.roleId,
            speciality: this.speciality,
            qualification: this.qualification,
            registrationNo: this.registrationNo,
            careerStartDate: this.careerStartDate ? this.careerStartDate.toISOString().split('T')[0] : null
        };
        if (this.userId !== null) {
            json.userId = this.userId;
        }
        if (this.password !== null) {
            json.password = this.password;
        }
        return json;
    }
}