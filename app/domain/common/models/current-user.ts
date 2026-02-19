import type { ConsentAcceptance } from "./consent-acceptance";
import type { PasswordChangeRequirement } from "./password-change-requirement";
import { UserType } from "./user-type";

export type CurrentUserProps = {
    userType: UserType;
    email: string | null;
    phone: string | null;
    isEmailVerified: boolean;
    isPhoneVerified: boolean;
    consentAcceptance: ConsentAcceptance;
    passwordChangeRequirement: PasswordChangeRequirement;
    accountSetupCompleted: boolean;
    onboardingCompleted: boolean;
}

export abstract class CurrentUser {
    public readonly userType: UserType;
    public readonly email: string | null;
    public readonly phone: string | null;
    public readonly isEmailVerified: boolean;
    public readonly isPhoneVerified: boolean;
    public readonly consentAcceptance: ConsentAcceptance;
    public readonly passwordChangeRequirement: PasswordChangeRequirement;
    public readonly accountSetupCompleted: boolean;
    public readonly onboardingCompleted: boolean;

    constructor({ userType, email, phone, isEmailVerified, isPhoneVerified, consentAcceptance, passwordChangeRequirement, accountSetupCompleted, onboardingCompleted }: CurrentUserProps) {
        this.userType = userType;
        this.email = email;
        this.phone = phone;
        this.isEmailVerified = isEmailVerified;
        this.isPhoneVerified = isPhoneVerified;
        this.consentAcceptance = consentAcceptance;
        this.passwordChangeRequirement = passwordChangeRequirement;
        this.accountSetupCompleted = accountSetupCompleted;
        this.onboardingCompleted = onboardingCompleted;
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
}