import type { JsonObject } from "@/core/types/json";
import { UserType } from "./user-type";

export type CurrentUserProps = {
    id: number;
    userType: UserType;
    isSetupCompleted: boolean;
}

export abstract class CurrentUser {
    public readonly id: number;
    public readonly userType: UserType;
    public readonly isSetupCompleted: boolean;

    constructor({ id, userType, isSetupCompleted }: CurrentUserProps) {
        this.id = id;
        this.userType = userType;
        this.isSetupCompleted = isSetupCompleted;
    }

    abstract get fullName(): string;

    abstract get identifier(): string;

    abstract get profileUrl(): string | null;

    get idString() {
        return this.id.toString();
    }

    get isStaff(): boolean {
        return this.userType === UserType.STAFF;
    }

    get isPatient(): boolean {
        return this.userType === UserType.PATIENT;
    }
}