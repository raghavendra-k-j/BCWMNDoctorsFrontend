import type { PatientId } from "../types/patient-id";
import type { UserId } from "../types/user-id";

export function formatUserId(userId: UserId): string {
    return userId.toString().padStart(5, '0');
}

export function formatPatientId(patientId: PatientId): string {
    return `#${patientId.toString().padStart(5, '0')}`;
}
