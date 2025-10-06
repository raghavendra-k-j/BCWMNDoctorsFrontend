import { CurrentUser } from "./current-user";
import { UserRole } from "./user-role";
import { UserRoleType } from "./user-role-type";
import type { JsonObject } from "@/core/types/json";

export class AdminUser extends CurrentUser {
    public readonly email: string;
    public readonly firstName: string;
    public readonly lastName: string;
    public readonly role: UserRole;

    constructor({ id, userType, email, firstName, lastName, role }: { id: number; userType: UserRoleType; email: string; firstName: string; lastName: string; role: UserRole }) {
        super({ id, userType });
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.role = role;
    }

    static fromJson(json: JsonObject): AdminUser {
        return new AdminUser({
            id: json.id,
            userType: UserRoleType.fromValue(json.userType),
            email: json.email,
            firstName: json.firstName,
            lastName: json.lastName,
            role: UserRole.fromJson(json.role)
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