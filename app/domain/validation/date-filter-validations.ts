export const validateDateFilterRange = (startDate: Date | null, endDate: Date | null) => {
    if (endDate && !startDate) {
        return "Start date cannot be empty";
    }
    if (startDate && endDate && startDate > endDate) {
        return "Start date cannot be greater than end date";
    }
    return null;
};

export const validatePersonSelectorLength = (selectedIds: string[], maxLength: number) => {
    if (selectedIds.length > maxLength) {
        return `You can select up to ${maxLength} items only`;
    }
    return null;
};
export const validateTimeFilterRange = (startTime: { hours: number; minutes: number } | null, endTime: { hours: number; minutes: number } | null) => {

    if (startTime && endTime) {
        const startTotalMinutes = startTime.hours * 60 + startTime.minutes;
        const endTotalMinutes = endTime.hours * 60 + endTime.minutes;
        if (startTotalMinutes > endTotalMinutes) {
            return "Start time greater than end time";
        }
    }
    return null;
};
