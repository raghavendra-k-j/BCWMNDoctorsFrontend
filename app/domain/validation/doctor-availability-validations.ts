import type { DayOfWeek } from "@/domain/common/models/day-of-week";
import type { TimeValue } from "@/domain/common/models/time-value";

export function validateDaysOfWeek(value: DayOfWeek[] | null): string | null {
    if (!value || value.length === 0) {
        return "Please select at least one day.";
    }
    return null;
}

export function validateStartTime(value: TimeValue | null, effectiveFrom: Date | null, effectiveTo: Date | null): string | null {
    if (!value) {
        return "Start time is required.";
    }
    if (effectiveFrom && effectiveTo) {
        const fromDate = new Date(effectiveFrom);
        const toDate = new Date(effectiveTo);
        fromDate.setHours(0, 0, 0, 0);
        toDate.setHours(0, 0, 0, 0);

        if (fromDate.getTime() === toDate.getTime()) {
            const now = new Date();
            const startOfToday = new Date(now);
            startOfToday.setHours(0, 0, 0, 0);

            if (fromDate.getTime() === startOfToday.getTime()) {
                const currentTotalMinutes = now.getHours() * 60 + now.getMinutes();
                const startTotalMinutes = value.hours * 60 + value.minutes;
                if (startTotalMinutes <= currentTotalMinutes) {
                    return "Start time must be after the current time for today.";
                }
            }
        }
    }
    return null;
}

export function validateEndTime(value: TimeValue | null, startTime: TimeValue | null): string | null {
    if (!value) {
        return "End time is required.";
    }
    if (startTime && value) {
        const startMinutes = startTime.hours * 60 + startTime.minutes;
        const endMinutes = value.hours * 60 + value.minutes;
        if (endMinutes <= startMinutes) {
            return "End time must be after start time.";
        }
        if (endMinutes - startMinutes < 30) {
            return "Duration must be at least 30 minutes.";
        }
    }
    return null;
}

export function validateSlotDuration(value: number | null): string | null {
    if (!value || value <= 0) {
        return "Slot duration must be greater than 0.";
    }
    if (value < 5) {
        return "Slot duration must be at least 5 minutes.";
    }
    if (value > 180) {
        return "Slot duration must be at most 180 minutes.";
    }
    if (value % 5 !== 0) {
        return "Slot duration must be a multiple of 5 minutes.";
    }
    return null;
}

export function validateBufferTime(value: number | null): string | null {
    if (value === null || value === undefined) return null;
    if (value < 0) {
        return "Buffer time cannot be negative.";
    }
    if (value > 60) {
        return "Buffer time must be at most 60 minutes.";
    }
    return null;
}

export function validateEffectiveFrom(value: Date | null): string | null {
    if (!value) {
        return "Effective from date is required.";
    }
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const selectedDate = new Date(value);
    selectedDate.setHours(0, 0, 0, 0);
    if (selectedDate < now) {
        return "Effective from date cannot be in the past.";
    }
    return null;
}

export function validateEffectiveTo(value: Date | null, effectiveFrom: Date | null): string | null {
    if (!value) {
        return "Effective to date is required.";
    }
    if (effectiveFrom && value) {
        const fromDate = new Date(effectiveFrom);
        const toDate = new Date(value);
        fromDate.setHours(0, 0, 0, 0);
        toDate.setHours(0, 0, 0, 0);
        if (toDate < fromDate) {
            return "Effective to must be on or after effective from.";
        }
    }
    return null;
}
