import { UNAVAILABILITY_REASON_MAX_LENGTH, UNAVAILABILITY_REASON_MIN_LENGTH, UNAVAILABILITY_NOTES_MAX_LENGTH } from "../common/const/availability-const";
import { formatTemplate } from "./format-template";
import type { TimeValue } from "../common/models/time-value";

export function validateReason(value: string, {
    label = "Reason",
    required = true,
    minLength = UNAVAILABILITY_REASON_MIN_LENGTH,
    maxLength = UNAVAILABILITY_REASON_MAX_LENGTH,
    requiredError = '{label} is required',
    minLengthError = '{label} must be at least {minLength} characters',
    maxLengthError = '{label} must be at most {maxLength} characters'
}: {
    label?: string;
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    requiredError?: string;
    minLengthError?: string;
    maxLengthError?: string;
} = {}): string | null {
    const trimmed = value.trim();
    if (required && trimmed.length === 0) {
        return formatTemplate(requiredError, { label });
    }
    if (!required && trimmed.length === 0) return null;
    if (trimmed.length < minLength) return formatTemplate(minLengthError, { label, minLength });
    if (trimmed.length > maxLength) return formatTemplate(maxLengthError, { label, maxLength });
    return null;
}

export function validateStartDate(startDate: Date | null, endDate: Date | null, {
    label = "Start date",
    required = true,
    requiredError = '{label} is required',
    beforeEndError = '{label} must be before or on end date'
}: {
    label?: string;
    required?: boolean;
    requiredError?: string;
    beforeEndError?: string;
} = {}): string | null {
    if (required && startDate === null) {
        return formatTemplate(requiredError, { label });
    }
    if (startDate && endDate && startDate > endDate) {
        return formatTemplate(beforeEndError, { label });
    }
    return null;
}

export function validateEndDate(endDate: Date | null, startDate: Date | null, {
    label = "End date",
    required = true,
    requiredError = '{label} is required',
    afterStartError = '{label} must be after or on start date'
}: {
    label?: string;
    required?: boolean;
    requiredError?: string;
    afterStartError?: string;
} = {}): string | null {
    if (required && endDate === null) {
        return formatTemplate(requiredError, { label });
    }
    if (endDate && startDate && endDate < startDate) {
        return formatTemplate(afterStartError, { label });
    }
    return null;
}

export function validateStartTime(startTime: TimeValue | null, endTime: TimeValue | null, {
    label = "Start time",
    required = true,
    requiredError = '{label} is required',
    beforeEndError = '{label} must be before end time'
}: {
    label?: string;
    required?: boolean;
    requiredError?: string;
    beforeEndError?: string;
} = {}): string | null {
    if (required && startTime === null) {
        return formatTemplate(requiredError, { label });
    }
    if (startTime && endTime && startTime.hours * 60 + startTime.minutes >= endTime.hours * 60 + endTime.minutes) {
        return formatTemplate(beforeEndError, { label });
    }
    return null;
}

export function validateEndTime(endTime: TimeValue | null, startTime: TimeValue | null, {
    label = "End time",
    required = true,
    requiredError = '{label} is required',
    afterStartError = '{label} must be after start time'
}: {
    label?: string;
    required?: boolean;
    requiredError?: string;
    afterStartError?: string;
} = {}): string | null {
    if (required && endTime === null) {
        return formatTemplate(requiredError, { label });
    }
    if (endTime && startTime && endTime.hours * 60 + endTime.minutes <= startTime.hours * 60 + startTime.minutes) {
        return formatTemplate(afterStartError, { label });
    }
    return null;
}

export function validateNotes(value: string, {
    label = "Notes",
    required = false,
    maxLength = UNAVAILABILITY_NOTES_MAX_LENGTH,
    requiredError = '{label} is required',
    maxLengthError = '{label} must be at most {maxLength} characters'
}: {
    label?: string;
    required?: boolean;
    maxLength?: number;
    requiredError?: string;
    maxLengthError?: string;
} = {}): string | null {
    const trimmed = value.trim();
    if (required && trimmed.length === 0) {
        return formatTemplate(requiredError, { label });
    }
    if (!required && trimmed.length === 0) return null;
    if (trimmed.length > maxLength) return formatTemplate(maxLengthError, { label, maxLength });
    return null;
}
