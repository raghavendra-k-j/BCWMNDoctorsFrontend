import type { JsonObject } from "@/core/types/json";
import { UserType } from "./user-type";

export type CurrentUserProps = {
    id: number;
    userType: UserType;
}

export abstract class CurrentUser {
    public readonly id: number;
    public readonly userType: UserType;

    constructor({ id, userType }: CurrentUserProps) {
        this.id = id;
        this.userType = userType;
    }

    abstract get fullName(): string;

    abstract get identifier(): string;

    abstract get profileUrl(): string | null;

    get idString() {
        return this.id.toString();
    }

    get isAdmin(): boolean {
        return this.userType === UserType.ADMIN;
    }

    get isPatient(): boolean {
        return this.userType === UserType.PATIENT;
    }
}