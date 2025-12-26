import type { JsonObject } from "@/core/types/json";
import { UserType, UserTypeSchema } from "@/domain/common/models/user-type";
import { type ContactVerificationStatus, ContactVerificationStatusSchema } from "./contact-verification-status";

type BaseUserOnboardingStatusProps = {
    userType: UserType;
    contactVerificationStatus: ContactVerificationStatus;
    onboardingCompleted: boolean;
};

type StaffOnboardingStatusProps = BaseUserOnboardingStatusProps & {
    doctorProfileSetupEnabled: boolean | null;
    doctorProfileSetupRequired: boolean | null;
    doctorProfileSetupComplete: boolean | null;
};

export abstract class UserOnboardingStatus {
    readonly userType: UserType;
    readonly contactVerificationStatus: ContactVerificationStatus;
    readonly onboardingCompleted: boolean;

    constructor(props: BaseUserOnboardingStatusProps) {
        this.userType = props.userType;
        this.contactVerificationStatus = props.contactVerificationStatus;
        this.onboardingCompleted = props.onboardingCompleted;
    }
}

export class StaffOnboardingStatus extends UserOnboardingStatus {
    readonly doctorProfileSetupEnabled: boolean | null;
    readonly doctorProfileSetupRequired: boolean | null;
    readonly doctorProfileSetupComplete: boolean | null;

    constructor(props: StaffOnboardingStatusProps) {
        super(props);
        this.doctorProfileSetupEnabled = props.doctorProfileSetupEnabled;
        this.doctorProfileSetupRequired = props.doctorProfileSetupRequired;
        this.doctorProfileSetupComplete = props.doctorProfileSetupComplete;
    }
}

export class PatientOnboardingStatus extends UserOnboardingStatus { }

export function parseUserOnboardingStatus(json: JsonObject): UserOnboardingStatus {
    const userType = UserTypeSchema.parse(json.userType);
    const contactVerificationStatus = ContactVerificationStatusSchema.parse(json.contactVerificationStatus);
    const base = {
        userType,
        contactVerificationStatus,
        onboardingCompleted: json.onboardingCompleted,
    };

    if (userType.isStaff) {
        return new StaffOnboardingStatus({
            ...base,
            doctorProfileSetupEnabled: json.doctorProfileSetupEnabled,
            doctorProfileSetupRequired: json.doctorProfileSetupRequired,
            doctorProfileSetupComplete: json.doctorProfileSetupComplete,
        });
    }
    else if (userType.isPatient) {
        return new PatientOnboardingStatus(base);
    }
    throw new Error("Invalid user type: " + userType.value);
}