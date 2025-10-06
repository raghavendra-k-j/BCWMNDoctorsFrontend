import { UserRoleType } from "./user-role-type";

export abstract class CurrentUser {
    public readonly id: number;
    public readonly userType: UserRoleType;

    constructor({ id, userType }: { id: number; userType: UserRoleType }) {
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
        return this.userType === UserRoleType.ADMIN;
    }

    get isPatient(): boolean {
        return this.userType === UserRoleType.PATIENT;
    }

    
}