import { CONSULTATION_REASON_MAX_LENGTH, CONSULTATION_REASON_MIN_LENGTH, CONSULTATION_SYMPTOMS_MAX_LENGTH, CONSULTATION_SYMPTOMS_MIN_LENGTH } from "../common/const/consulation-const";

export function validateConsulationReason(value: string): string | null {
    if (!value.trim()) return "Reason is required";
    if (value.length < CONSULTATION_REASON_MIN_LENGTH) return `Reason must be at least ${CONSULTATION_REASON_MIN_LENGTH} characters`;
    if (value.length > CONSULTATION_REASON_MAX_LENGTH) return `Reason must be less than ${CONSULTATION_REASON_MAX_LENGTH} characters`;
    return null;
}

export function validateConsulationSymptoms(value: string, { required = false }: { required: boolean }): string | null {
    if (required && !value.trim()) return "Symptoms are required";
    if (value.trim() && value.length < CONSULTATION_SYMPTOMS_MIN_LENGTH) return `Symptoms must be at least ${CONSULTATION_SYMPTOMS_MIN_LENGTH} characters if provided`;
    if (value.length > CONSULTATION_SYMPTOMS_MAX_LENGTH) return `Symptoms must be less than ${CONSULTATION_SYMPTOMS_MAX_LENGTH} characters`;
    return null;
}