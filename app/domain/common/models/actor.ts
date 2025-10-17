import type { JsonObject } from "@/core/types/json";
import type { UserId } from "../types/user-id";

export class AdminActor {
    id: UserId;
    email: string;
    firstName: string;
    lastName: string;

    constructor({ id, email, firstName, lastName }: { id: UserId; email: string; firstName: string; lastName: string; }) {
        this.id = id;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
    }

    get fullName(): string {
        return `${this.firstName} ${this.lastName}`;
    }

    static fromJson(json: JsonObject): AdminActor {
        return new AdminActor({
            id: json.id as UserId,
            email: json.email,
            firstName: json.firstName,
            lastName: json.lastName,
        });
    }
}