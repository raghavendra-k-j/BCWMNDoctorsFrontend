import { CANCEL_REASON_MAX_LENGTH, CANCEL_REASON_MIN_LENGTH, CONSULTATION_REASON_MAX_LENGTH, CONSULTATION_REASON_MIN_LENGTH, CONSULTATION_SYMPTOMS_MAX_LENGTH, CONSULTATION_SYMPTOMS_MIN_LENGTH } from "../common/const/consulation-const";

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

export function validateCancelReason(value: string): string | null {
    if (!value.trim()) return "Reason is required";
    if (value.length < CANCEL_REASON_MIN_LENGTH) return `Reason must be at least ${CANCEL_REASON_MIN_LENGTH} characters`;
    if (value.length > CANCEL_REASON_MAX_LENGTH) return `Reason must be less than ${CANCEL_REASON_MAX_LENGTH} characters`;
    return null;
}


export function validateRefundAmount(value: string, { minAmount, maxAmount }: { minAmount: number, maxAmount: number }): string | null {
    const num = parseFloat(value);
    if (isNaN(num)) return "Refund amount must be a valid number";
    if (!Number.isInteger(num)) return "Refund amount must be a whole number";
    if (num < minAmount) return `Refund amount cannot be less than ${minAmount}`;
    if (num > maxAmount) return `Refund amount cannot be greater than ${maxAmount}`;
    return null;
}



