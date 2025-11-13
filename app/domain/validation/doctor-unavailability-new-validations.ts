import type { TimeValue } from "@/domain/common/models/time-value";

export function validateReason(value: string): string | null {
    if (!value || value.trim() === "") {
        return "Reason is required";
    }
    if (value.trim().length < 3) {
        return "Reason must be at least 3 characters";
    }
    if (value.length > 200) {
        return "Reason must not exceed 200 characters";
    }
    return null;
}

export function validateStartDate(value: Date | null, endDate: Date | null): string | null {
    if (!value) {
        return "Start date is required";
    }
    if (endDate && value > endDate) {
        return "Start date cannot be after end date";
    }
    return null;
}

export function validateEndDate(value: Date | null, startDate: Date | null): string | null {
    if (!value) {
        return "End date is required";
    }
    if (startDate && value < startDate) {
        return "End date cannot be before start date";
    }
    return null;
}

export function validateStartTime(value: TimeValue | null, endTime: TimeValue | null, isSameDay: boolean): string | null {
    if (!value) {
        return "Start time is required";
    }
    if (isSameDay && endTime && value.totalMinutes >= endTime.totalMinutes) {
        return "Start time must be before end time";
    }
    return null;
}

export function validateEndTime(value: TimeValue | null, startTime: TimeValue | null, isSameDay: boolean): string | null {
    if (!value) {
        return "End time is required";
    }
    if (isSameDay && startTime && value.totalMinutes <= startTime.totalMinutes) {
        return "End time must be after start time";
    }
    return null;
}

export function validateNotes(value: string): string | null {
    if (value && value.length > 500) {
        return "Notes must not exceed 500 characters";
    }
    return null;
}
