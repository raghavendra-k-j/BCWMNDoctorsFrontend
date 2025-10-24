import { NonWorkingDayType, RecurrenceType } from "../usermgmt/models/non-working-day-models";

const DESCRIPTION_MIN_LENGTH = 3;
const DESCRIPTION_MAX_LENGTH = 500;

export function validateDate(date: Date | null): string | null {
    if (date === null) {
        return "Please select a date.";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);

    if (dateOnly < today) {
        return "The date can't be in the past.";
    }

    return null;
}

export function validateType(type: NonWorkingDayType | null): string | null {
    if (type === null || type === undefined) {
        return "Please select a type.";
    }
    return null;
}

export function validateRecurrenceType(recurrenceType: RecurrenceType | null): string | null {
    if (recurrenceType === null || recurrenceType === undefined) {
        return "Please select a recurrence type.";
    }
    return null;
}

export function validateDescription(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) {
        return "Please enter a description.";
    }
    if (trimmed.length < DESCRIPTION_MIN_LENGTH) {
        return `The description should be at least ${DESCRIPTION_MIN_LENGTH} characters long.`;
    }
    if (trimmed.length > DESCRIPTION_MAX_LENGTH) {
        return `The description can't exceed ${DESCRIPTION_MAX_LENGTH} characters.`;
    }
    return null;
}
