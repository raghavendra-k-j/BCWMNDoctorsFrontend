import { ApptDerivedStatus } from "@/domain/appt/models/appt-derived-statuses";
import { Permissions } from "@/domain/auth/models/permissions";
import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { UserType } from "@/domain/common/models/user-type";

/** Statuses where viewing medical records is permitted. */
const VIEW_ALLOWED_STATUSES: ApptDerivedStatus[] = [
    ApptDerivedStatus.CONFIRMED,
    ApptDerivedStatus.COMPLETED,
    ApptDerivedStatus.CANCELLED,
    ApptDerivedStatus.EXPIRED,
];

/** Statuses where upload / edit / delete of medical records is permitted. */
const WRITE_ALLOWED_STATUSES: ApptDerivedStatus[] = [
    ApptDerivedStatus.CONFIRMED,
];

export function shouldShowMedicalReportsWriteButton({ currentUser, apptDerivedStatus }: { currentUser: CurrentUser, apptDerivedStatus: ApptDerivedStatus }) {
    // Upload / Edit / Delete is only allowed when appointment is CONFIRMED
    if (!WRITE_ALLOWED_STATUSES.includes(apptDerivedStatus)) {
        return false;
    }
    // For Patient's no permissions check is required
    if (currentUser.userType === UserType.PATIENT) {
        return true;
    }
    // For Staff, Check Permission
    if (currentUser.userType == UserType.STAFF) {
        return (currentUser as CurrentStaffUser).sessionRole.hasAnyPermission([
            Permissions.PATIENT_MEDICAL_RECORDS_CREATE,
            Permissions.PATIENT_MEDICAL_RECORDS_EDIT,
            Permissions.PATIENT_MEDICAL_RECORDS_DELETE
        ]);
    }
    return false;
}

export function shouldShowMedicalRecordsViewButton({ currentUser, apptDerivedStatus }: { currentUser: CurrentUser, apptDerivedStatus: ApptDerivedStatus }) {
    // View is only allowed once the appointment is confirmed (CONFIRMED / COMPLETED / CANCELLED / EXPIRED)
    if (!VIEW_ALLOWED_STATUSES.includes(apptDerivedStatus)) {
        return false;
    }
    // For Patient's no permissions check is required
    if (currentUser.userType === UserType.PATIENT) {
        return true;
    }
    // For Staff, Check Permission
    if (currentUser.userType == UserType.STAFF) {
        return (
            (currentUser as CurrentStaffUser).sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_VIEW)
        );
    }
    return false;
}

// Check if user can create medical records
export function shouldShowMedicalRecordsCreateAction({currentUser, apptDerivedStatus}: {currentUser: CurrentUser, apptDerivedStatus: ApptDerivedStatus}) {
    // Upload is only allowed when appointment is CONFIRMED
    if (!WRITE_ALLOWED_STATUSES.includes(apptDerivedStatus)) {
        return false;
    }
    // If Patient, no permission check is required
    if (currentUser.userType === UserType.PATIENT) {
        return true;
    }
    // For Staff, Check Permission
    if (currentUser.userType == UserType.STAFF) {
        return (
            (currentUser as CurrentStaffUser).sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_CREATE)
        );
    }
    return false;
}

// Check if user can edit medical records
export function shouldShowMedicalRecordsEditAction({currentUser, apptDerivedStatus}: {currentUser: CurrentUser, apptDerivedStatus: ApptDerivedStatus}) {
    // Edit is only allowed when appointment is CONFIRMED
    if (!WRITE_ALLOWED_STATUSES.includes(apptDerivedStatus)) {
        return false;
    }
    // If Patient, no permission check is required
    if (currentUser.userType === UserType.PATIENT) {
        return true;
    }
    // For Staff, Check Permission
    if (currentUser.userType == UserType.STAFF) {
        return (
            (currentUser as CurrentStaffUser).sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_EDIT)
        );
    }
    return false;
}

// Check if user can delete medical records
export function shouldShowMedicalRecordsDeleteAction({currentUser, apptDerivedStatus}: {currentUser: CurrentUser, apptDerivedStatus: ApptDerivedStatus}) {
    // Delete is only allowed when appointment is CONFIRMED
    if (!WRITE_ALLOWED_STATUSES.includes(apptDerivedStatus)) {
        return false;
    }
    // If Patient, no permission check is required
    if (currentUser.userType === UserType.PATIENT) {
        return true;
    }
    // For Staff, Check Permission
    if (currentUser.userType == UserType.STAFF) {
        return (
            (currentUser as CurrentStaffUser).sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_DELETE)
        );
    }
    return false;
}