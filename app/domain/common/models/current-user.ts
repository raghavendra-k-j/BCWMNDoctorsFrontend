import { UserType } from "./user-type";

export type CurrentUserProps = {
    userType: UserType;
    email: string | null;
    phone: string | null;
    isEmailVerified: boolean;
    isPhoneVerified: boolean;
    consentAccepted: boolean;
    accountSetupCompleted: boolean;
}

export abstract class CurrentUser {
    public readonly userType: UserType;
    public readonly email: string | null;
    public readonly phone: string | null;
    public readonly isEmailVerified: boolean;
    public readonly isPhoneVerified: boolean;
    public readonly consentAccepted: boolean;
    public readonly accountSetupCompleted: boolean;

    constructor({ userType, email, phone, isEmailVerified, isPhoneVerified, consentAccepted, accountSetupCompleted }: CurrentUserProps) {
        this.userType = userType;
        this.email = email;
        this.phone = phone;
        this.isEmailVerified = isEmailVerified;
        this.isPhoneVerified = isPhoneVerified;
        this.consentAccepted = consentAccepted;
        this.accountSetupCompleted = accountSetupCompleted;
    }

    abstract get userId(): string;

    abstract get fullName(): string;

    abstract get fullNameWithSalutation(): string;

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

    abstract copyWith(props: Partial<{ profilePictureUrl: string | null }>): CurrentUser;
}