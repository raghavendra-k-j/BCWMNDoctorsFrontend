import type { DoctorProfileSetupPolicy } from "@/domain/common/models/doctor-profile-setup-policy";
import type { DoctorProfileSetupStatus } from "@/domain/common/models/doctor-profile-setup-status";
import type { EmailVerificationPolicy } from "@/domain/common/models/verification-policy";
import type { EmailVerificationStatus } from "@/domain/common/models/verification-status";

export function shouldRequestEmailVerification(status: EmailVerificationStatus, policy: EmailVerificationPolicy) {
    // If policy is disabled or email is already verified, return false
    if (!policy.enabled || status.isVerified) {
        return false;
    }
    // If policy is not required and email is skipped, return false
    if (!policy.required && status.isSkipped) {
        return false;
    }
    return true;
}


export function shouldRequestDoctorProfileSetup(status: DoctorProfileSetupStatus, policy: DoctorProfileSetupPolicy | null) {
    // If policy is disabled or profile is already completed, return false
    if (!policy?.enabled || status.isCompleted) {
        return false;
    }
    // If policy is not required and is skipped, return false
    if (!policy?.required && status.isSkipped) {
        return false;
    }
    return true;
}


export function calculateRemainingSeconds(targetDate: Date | null | undefined): number {
    if (!targetDate) {
        return 0;
    }
    const now = Date.now();
    const target = new Date(targetDate).getTime();
    return Math.max(0, Math.ceil((target - now) / 1000));
}