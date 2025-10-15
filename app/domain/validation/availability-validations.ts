import type { DayOfWeek } from "../usermgmt/models/availability-models";
import type { BreakSlot } from "../usermgmt/models/availability-models";
import type { NonWorkingDayType, RecurrenceType } from "../usermgmt/models/non-working-day-models";

function formatTemplate(template: string, replacements: { [k: string]: string | number }) {
    return Object.keys(replacements).reduce((s, key) => {
        const re = new RegExp(`\\{${key}\\}`, 'g');
        return s.replace(re, String(replacements[key]));
    }, template);
}

// Time validation helper
function parseTime(time: string): { hours: number; minutes: number } | null {
    const match = time.match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return null;
    const hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
    return { hours, minutes };
}

function timeToMinutes(time: string): number {
    const parsed = parseTime(time);
    if (!parsed) return -1;
    return parsed.hours * 60 + parsed.minutes;
}

// Availability validations
export function validateDayOfWeek({
    value,
    label = "Day of Week",
    required = true,
    requiredError = '{label} is required',
}: {
    value: DayOfWeek | null;
    label?: string;
    required?: boolean;
    requiredError?: string;
}): string | null {
    if (required && (value === null || value === undefined)) {
        return formatTemplate(requiredError, { label });
    }
    return null;
}

export function validateTime({
    value,
    label = "Time",
    required = true,
    requiredError = '{label} is required',
    invalidFormatError = '{label} must be in HH:mm format (e.g., 09:30)',
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    invalidFormatError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) {
        return formatTemplate(requiredError, { label });
    }

    if (!required && trimmed.length === 0) return null;

    const parsed = parseTime(trimmed);
    if (!parsed) {
        return formatTemplate(invalidFormatError, { label });
    }

    return null;
}

export function validateTimeRange({
    startTime,
    endTime,
    startLabel = "Start Time",
    endLabel = "End Time",
    invalidRangeError = '{endLabel} must be after {startLabel}',
    minDurationMinutes = 15,
    minDurationError = 'Duration must be at least {minDurationMinutes} minutes',
}: {
    startTime: string;
    endTime: string;
    startLabel?: string;
    endLabel?: string;
    invalidRangeError?: string;
    minDurationMinutes?: number;
    minDurationError?: string;
}): string | null {
    const startMinutes = timeToMinutes(startTime);
    const endMinutes = timeToMinutes(endTime);

    if (startMinutes === -1 || endMinutes === -1) return null; // Let individual time validation handle format errors

    if (endMinutes <= startMinutes) {
        return formatTemplate(invalidRangeError, { startLabel, endLabel });
    }

    const duration = endMinutes - startMinutes;
    if (duration < minDurationMinutes) {
        return formatTemplate(minDurationError, { minDurationMinutes });
    }

    return null;
}

export function validateSlotDuration({
    value,
    label = "Slot Duration",
    required = true,
    minDuration = 5,
    maxDuration = 180,
    requiredError = '{label} is required',
    minError = '{label} must be at least {minDuration} minutes',
    maxError = '{label} must be at most {maxDuration} minutes',
    multipleOf = 5,
    multipleError = '{label} must be a multiple of {multipleOf} minutes',
}: {
    value: number | string;
    label?: string;
    required?: boolean;
    minDuration?: number;
    maxDuration?: number;
    requiredError?: string;
    minError?: string;
    maxError?: string;
    multipleOf?: number;
    multipleError?: string;
}): string | null {
    if (required && (value === '' || value === null || value === undefined)) {
        return formatTemplate(requiredError, { label });
    }

    if (!required && (value === '' || value === null || value === undefined)) return null;

    const numValue = typeof value === 'string' ? parseInt(value, 10) : value;

    if (isNaN(numValue)) {
        return formatTemplate(requiredError, { label });
    }

    if (numValue < minDuration) {
        return formatTemplate(minError, { label, minDuration });
    }

    if (numValue > maxDuration) {
        return formatTemplate(maxError, { label, maxDuration });
    }

    if (multipleOf && numValue % multipleOf !== 0) {
        return formatTemplate(multipleError, { label, multipleOf });
    }

    return null;
}

export function validateBreakSlots({
    breakSlots,
    startTime,
    endTime,
    label = "Break Slots",
    invalidBreakTimeError = 'Break slot {index} has invalid time format',
    breakOutsideRangeError = 'Break slot {index} must be within working hours',
    invalidBreakRangeError = 'Break slot {index} end time must be after start time',
    overlappingBreaksError = 'Break slots {index1} and {index2} overlap',
}: {
    breakSlots: BreakSlot[];
    startTime: string;
    endTime: string;
    label?: string;
    invalidBreakTimeError?: string;
    breakOutsideRangeError?: string;
    invalidBreakRangeError?: string;
    overlappingBreaksError?: string;
}): string | null {
    const workStartMinutes = timeToMinutes(startTime);
    const workEndMinutes = timeToMinutes(endTime);

    if (workStartMinutes === -1 || workEndMinutes === -1) return null; // Let time validation handle this

    for (let i = 0; i < breakSlots.length; i++) {
        const breakSlot = breakSlots[i];
        const breakStartMinutes = timeToMinutes(breakSlot.start);
        const breakEndMinutes = timeToMinutes(breakSlot.end);

        // Validate time format
        if (breakStartMinutes === -1 || breakEndMinutes === -1) {
            return formatTemplate(invalidBreakTimeError, { index: i + 1 });
        }

        // Validate break is within working hours
        if (breakStartMinutes < workStartMinutes || breakEndMinutes > workEndMinutes) {
            return formatTemplate(breakOutsideRangeError, { index: i + 1 });
        }

        // Validate break range
        if (breakEndMinutes <= breakStartMinutes) {
            return formatTemplate(invalidBreakRangeError, { index: i + 1 });
        }

        // Check for overlapping breaks
        for (let j = i + 1; j < breakSlots.length; j++) {
            const otherBreak = breakSlots[j];
            const otherStartMinutes = timeToMinutes(otherBreak.start);
            const otherEndMinutes = timeToMinutes(otherBreak.end);

            if (otherStartMinutes === -1 || otherEndMinutes === -1) continue;

            // Check if breaks overlap
            if (
                (breakStartMinutes < otherEndMinutes && breakEndMinutes > otherStartMinutes) ||
                (otherStartMinutes < breakEndMinutes && otherEndMinutes > breakStartMinutes)
            ) {
                return formatTemplate(overlappingBreaksError, { index1: i + 1, index2: j + 1 });
            }
        }
    }

    return null;
}

export function validateEffectiveDate({
    value,
    label = "Effective Date",
    required = true,
    requiredError = '{label} is required',
    invalidDateError = '{label} must be a valid date',
    pastDateAllowed = false,
    pastDateError = '{label} cannot be in the past',
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    invalidDateError?: string;
    pastDateAllowed?: boolean;
    pastDateError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) {
        return formatTemplate(requiredError, { label });
    }

    if (!required && trimmed.length === 0) return null;

    const date = new Date(trimmed);
    if (isNaN(date.getTime())) {
        return formatTemplate(invalidDateError, { label });
    }

    if (!pastDateAllowed) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        date.setHours(0, 0, 0, 0);

        if (date < today) {
            return formatTemplate(pastDateError, { label });
        }
    }

    return null;
}

export function validateEffectiveDateRange({
    fromDate,
    toDate,
    fromLabel = "Effective From",
    toLabel = "Effective To",
    invalidRangeError = '{toLabel} must be on or after {fromLabel}',
}: {
    fromDate: string;
    toDate: string | null;
    fromLabel?: string;
    toLabel?: string;
    invalidRangeError?: string;
}): string | null {
    if (!toDate || toDate.trim().length === 0) return null;

    const from = new Date(fromDate);
    const to = new Date(toDate);

    if (isNaN(from.getTime()) || isNaN(to.getTime())) return null; // Let individual date validation handle this

    from.setHours(0, 0, 0, 0);
    to.setHours(0, 0, 0, 0);

    if (to < from) {
        return formatTemplate(invalidRangeError, { fromLabel, toLabel });
    }

    return null;
}

// Non-working day validations
export function validateNonWorkingDayType({
    value,
    label = "Type",
    required = true,
    requiredError = '{label} is required',
}: {
    value: NonWorkingDayType | null;
    label?: string;
    required?: boolean;
    requiredError?: string;
}): string | null {
    if (required && (value === null || value === undefined)) {
        return formatTemplate(requiredError, { label });
    }
    return null;
}

export function validateRecurrenceType({
    value,
    label = "Recurrence Type",
    required = true,
    requiredError = '{label} is required',
}: {
    value: RecurrenceType | null;
    label?: string;
    required?: boolean;
    requiredError?: string;
}): string | null {
    if (required && (value === null || value === undefined)) {
        return formatTemplate(requiredError, { label });
    }
    return null;
}

export function validateDescription({
    value,
    label = "Description",
    required = true,
    minLength = 3,
    maxLength = 500,
    requiredError = '{label} is required',
    minLengthError = '{label} must be at least {minLength} characters',
    maxLengthError = '{label} must be at most {maxLength} characters',
}: {
    value: string;
    label?: string;
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    requiredError?: string;
    minLengthError?: string;
    maxLengthError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) {
        return formatTemplate(requiredError, { label });
    }

    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < minLength) {
        return formatTemplate(minLengthError, { label, minLength });
    }

    if (trimmed.length > maxLength) {
        return formatTemplate(maxLengthError, { label, maxLength });
    }

    return null;
}
