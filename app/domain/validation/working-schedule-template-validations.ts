import { WORKING_SCHEDULE_TEMPLATE_NAME_MAX_LENGTH, WORKING_SCHEDULE_TEMPLATE_NAME_MIN_LENGTH } from "../common/const/availability-const";
import type { TimeValue } from "../common/models/time-value";

export function validateTemplateName(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) {
        return "Please enter a template name.";
    }
    if (trimmed.length < WORKING_SCHEDULE_TEMPLATE_NAME_MIN_LENGTH) {
        return `The name should be at least ${WORKING_SCHEDULE_TEMPLATE_NAME_MIN_LENGTH} characters long.`;
    }
    if (trimmed.length > WORKING_SCHEDULE_TEMPLATE_NAME_MAX_LENGTH) {
        return `The name can’t exceed ${WORKING_SCHEDULE_TEMPLATE_NAME_MAX_LENGTH} characters.`;
    }
    return null;
}

export function validateEffectiveFromDate(effectiveFromDate: Date | null, effectiveToDate: Date | null): string | null {
    if (effectiveFromDate === null) {
        return "Please select an effective from date.";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const fromDateOnly = new Date(effectiveFromDate);
    fromDateOnly.setHours(0, 0, 0, 0);

    if (fromDateOnly < today) {
        return "The effective from date can’t be in the past.";
    }

    if (effectiveToDate && effectiveFromDate > effectiveToDate) {
        return "The effective from date should be before or the same as the effective to date.";
    }

    return null;
}

export function validateEffectiveToDate(effectiveToDate: Date | null, effectiveFromDate: Date | null): string | null {
    if (effectiveToDate === null) {
        return null; // Optional
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const toDateOnly = new Date(effectiveToDate);
    toDateOnly.setHours(0, 0, 0, 0);

    if (toDateOnly < today) {
        return "The effective to date can’t be in the past.";
    }

    if (effectiveFromDate && effectiveToDate < effectiveFromDate) {
        return "The effective to date should be after or the same as the effective from date.";
    }

    return null;
}

export function validateSlotDurationMinutes(value: number): string | null {
    if (value < 15) {
        return "Slot duration must be at least 15 minutes.";
    }
    if (value > 480) {
        return "Slot duration can’t exceed 8 hours.";
    }
    return null;
}

export function validateBufferBeforeMinutes(value: number): string | null {
    if (value < 0) {
        return "Buffer before can’t be negative.";
    }
    if (value > 60) {
        return "Buffer before can’t exceed 1 hour.";
    }
    return null;
}

export function validateBufferAfterMinutes(value: number): string | null {
    if (value < 0) {
        return "Buffer after can’t be negative.";
    }
    if (value > 60) {
        return "Buffer after can’t exceed 1 hour.";
    }
    return null;
}

export function validateWindowStartTime(
    startTime: TimeValue | null,
    endTime: TimeValue | null
): string | null {
    if (!startTime) {
        return "Please select a start time.";
    }

    if (endTime) {
        const startMinutes = startTime.totalMinutes;
        const endMinutes = endTime.totalMinutes;

        if (startMinutes >= endMinutes) {
            return "The start time should be before the end time.";
        }
        if (endMinutes - startMinutes < 30) {
            return "The window duration must be at least 30 minutes.";
        }
    }

    return null;
}

export function validateWindowEndTime(
    endTime: TimeValue | null,
    startTime: TimeValue | null
): string | null {
    if (!endTime) {
        return "Please select an end time.";
    }

    if (startTime) {
        const startMinutes = startTime.totalMinutes;
        const endMinutes = endTime.totalMinutes;

        if (endMinutes <= startMinutes) {
            return "The end time should be after the start time.";
        }
        if (endMinutes - startMinutes < 30) {
            return "The window duration must be at least 30 minutes.";
        }
    }

    return null;
}