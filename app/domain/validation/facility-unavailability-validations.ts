import { UNAVAILABILITY_MIN_DURATION_MINUTES, UNAVAILABILITY_NOTES_MAX_LENGTH, UNAVAILABILITY_REASON_MAX_LENGTH, UNAVAILABILITY_REASON_MIN_LENGTH } from "../common/const/availability-const";
import type { TimeValue } from "../common/models/time-value";

export function validateReason(value: string): string | null {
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


export function validateStartDate(startDate: Date | null, endDate: Date | null, originalStartDate?: Date | null): string | null {
    if (startDate === null) {
        return "Please select a start date.";
    }

    const isOriginal = originalStartDate && startDate.getTime() === originalStartDate.getTime();

    if (!isOriginal) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const startDateOnly = new Date(startDate);
        startDateOnly.setHours(0, 0, 0, 0);

        if (startDateOnly < today) {
            return "The start date can’t be in the past.";
        }
    }

    if (endDate && startDate > endDate) {
        return "The start date should be before or the same as the end date.";
    }

    return null;
}

export function validateEndDate(endDate: Date | null, startDate: Date | null, originalEndDate?: Date | null): string | null {
    if (endDate === null) {
        return "Please select an end date.";
    }

    const isOriginal = originalEndDate && endDate.getTime() === originalEndDate.getTime();

    if (!isOriginal) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const endDateOnly = new Date(endDate);
        endDateOnly.setHours(0, 0, 0, 0);

        if (endDateOnly < today) {
            return "The end date can’t be in the past.";
        }
    }

    if (startDate && endDate < startDate) {
        return "The end date should be after or the same as the start date.";
    }

    return null;
}


export function validateStartTime(
    startTime: TimeValue | null,
    endTime: TimeValue | null,
    isSameDay: boolean,
    startDate?: Date | null,
    originalStartTime?: TimeValue | null,
    originalStartDate?: Date | null
): string | null {
    if (!startTime) {
        return "Please select a start time.";
    }

    if (startDate) {
        const now = new Date();
        const startOfToday = new Date(now);
        startOfToday.setHours(0, 0, 0, 0);

        const effectiveDate = new Date(startDate);
        effectiveDate.setHours(0, 0, 0, 0);

        if (isSameDay && effectiveDate.getTime() === startOfToday.getTime()) {
            const isOriginalDate = originalStartDate && startDate.getTime() === originalStartDate.getTime();
            const isOriginalTime = originalStartTime && startTime.hours === originalStartTime.hours && startTime.minutes === originalStartTime.minutes;
            if (!(isOriginalDate && isOriginalTime)) {
                const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();
                const startTotalMinutes = startTime.hours * 60 + startTime.minutes;
                if (startTotalMinutes <= currentTotalMinutes) {
                    return "Start time must be after the current time for today.";
                }
            }
        }
    }

    if (endTime) {
        const startMinutes = startTime.hours * 60 + startTime.minutes;
        const endMinutes = endTime.hours * 60 + endTime.minutes;

        if (isSameDay) {
            if (startMinutes >= endMinutes) {
                return "The start time should be before the end time.";
            }
            if (endMinutes - startMinutes < UNAVAILABILITY_MIN_DURATION_MINUTES) {
                return `The duration must be at least ${UNAVAILABILITY_MIN_DURATION_MINUTES} minutes.`;
            }
        } else {
            if (startMinutes < 0 || startMinutes >= 24 * 60) {
                return "Invalid start time.";
            }
        }
    }

    return null;
}


export function validateEndTime(
    endTime: TimeValue | null,
    startTime: TimeValue | null,
    isSameDay: boolean
): string | null {
    if (!endTime) {
        return "Please select an end time.";
    }

    if (startTime) {
        const startMinutes = startTime.hours * 60 + startTime.minutes;
        const endMinutes = endTime.hours * 60 + endTime.minutes;

        if (isSameDay) {
            if (endMinutes <= startMinutes) {
                return "The end time should be after the start time.";
            }
            if (endMinutes - startMinutes < UNAVAILABILITY_MIN_DURATION_MINUTES) {
                return `The duration must be at least ${UNAVAILABILITY_MIN_DURATION_MINUTES} minutes.`;
            }
        } else {
            if (endMinutes < 0 || endMinutes >= 24 * 60) {
                return "Invalid end time.";
            }
        }
    }

    return null;
}

export function validateNotes(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (trimmed.length > UNAVAILABILITY_NOTES_MAX_LENGTH) {
        return `Notes can’t exceed ${UNAVAILABILITY_NOTES_MAX_LENGTH} characters.`;
    }
    return null;
}