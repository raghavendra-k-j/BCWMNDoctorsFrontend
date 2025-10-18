import type { JsonObject } from "@/core/types/json";
import type { UserId } from "@/domain/common/types/user-id";

export class DoctorBase {
    public readonly id: UserId;
    public readonly firstName: string;
    public readonly lastName: string;

    constructor({ id, firstName, lastName }: { id: UserId; firstName: string; lastName: string }) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
    }

    get fullName(): string {
        return `${this.firstName} ${this.lastName}`;
    }

    static fromJson(json: JsonObject): DoctorBase {
        return new DoctorBase({
            id: json.id as UserId,
            firstName: json.firstName as string,
            lastName: json.lastName as string
        });
    }
}