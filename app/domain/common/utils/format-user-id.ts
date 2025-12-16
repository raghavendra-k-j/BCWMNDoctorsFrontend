import type { StaffId } from "../types/staff-id";

export function formatUserId(userId: StaffId): string {
    return userId.toString().padStart(5, '0');
}

export function formatPatientId(patientId: string): string {
    return `#${patientId}`;
}
