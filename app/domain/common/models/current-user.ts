import { UserType } from "./user-type";

export type CurrentUserProps = {
    userType: UserType;
    email: string | null;
    phone: string | null;
    accountSetupCompleted: boolean;
    onboardingCompleted: boolean;
}

export abstract class CurrentUser {
    public readonly userType: UserType;
    public readonly email: string | null;
    public readonly phone: string | null;
    public readonly accountSetupCompleted: boolean;
    public readonly onboardingCompleted: boolean;

    constructor({ userType, email, phone, accountSetupCompleted, onboardingCompleted }: CurrentUserProps) {
        this.userType = userType;
        this.email = email;
        this.phone = phone;
        this.accountSetupCompleted = accountSetupCompleted;
        this.onboardingCompleted = onboardingCompleted;
    }

    abstract get userId(): string;

    abstract get fullName(): string;

    abstract get identifier(): string;

    abstract get profileUrl(): string | null;

    get idString() {
        return this.userId;
    }

    get isStaff(): boolean {
        return this.userType === UserType.STAFF;
    }

    get isPatient(): boolean {
        return this.userType === UserType.PATIENT;
    }
}