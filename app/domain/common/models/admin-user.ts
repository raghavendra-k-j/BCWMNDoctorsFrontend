import type { JsonObject } from "@/core/types/json";
import { CurrentUser, type CurrentUserProps } from "./current-user";
import { StaffRoleBase } from "./staff-role-base";
import { UserType } from "./user-type";

type AdminUserProps = CurrentUserProps & {
    email: string;
    firstName: string;
    lastName: string;
    role: StaffRoleBase;
}

export class AdminUser extends CurrentUser {
    
    public readonly email: string;
    public readonly firstName: string;
    public readonly lastName: string;
    public readonly role: StaffRoleBase;

    constructor({ id, userType, email, firstName, lastName, role }: AdminUserProps) {
        super({ id, userType });
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.role = role;
    }

    static fromJson(json: JsonObject): AdminUser {
        return new AdminUser({
            id: json.id,
            userType: UserType.STAFF,
            email: json.email,
            firstName: json.firstName,
            lastName: json.lastName,
            role: StaffRoleBase.fromJson(json.role)
        });
    }

    get fullName(): string {
        return `${this.firstName} ${this.lastName}`;
    }

    get identifier(): string {
        return this.email;
    }

    get profileUrl(): string | null {
        return null;
    }

}