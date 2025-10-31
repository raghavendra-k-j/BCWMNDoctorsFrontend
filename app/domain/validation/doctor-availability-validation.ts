import { UNAVAILABILITY_REASON_MIN_LENGTH, UNAVAILABILITY_REASON_MAX_LENGTH } from "../common/const/availability-const";

export function validateUnavailabilityReason(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) {
        return "Please enter a reason.";
    }
    if (trimmed.length < UNAVAILABILITY_REASON_MIN_LENGTH) {
        return `The reason should be at least ${UNAVAILABILITY_REASON_MIN_LENGTH} characters long.`;
    }
    if (trimmed.length > UNAVAILABILITY_REASON_MAX_LENGTH) {
        return `The reason can’t exceed ${UNAVAILABILITY_REASON_MAX_LENGTH} characters.`;
    }
    return null;
}

export function validateUnavailabilityDate(date: Date | null): string | null {
    if (date === null) {
        return "Please select a date.";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);

    if (dateOnly < today) {
        return "The date can’t be in the past.";
    }

    return null;
}
