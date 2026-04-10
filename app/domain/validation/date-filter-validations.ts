export const validateDateFilterRange = (startDate: Date | null, endDate: Date | null, restrictFutureDates: boolean = false) => {
    if (restrictFutureDates) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (startDate) {
            const checkStart = new Date(startDate);
            checkStart.setHours(0, 0, 0, 0);
            if (checkStart > today) {
                return "Date cannot be in future";
            }
        }

        if (endDate) {
            const checkEnd = new Date(endDate);
            checkEnd.setHours(0, 0, 0, 0);
            if (checkEnd > today) {
                return "Date cannot be in future";
            }
        }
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
