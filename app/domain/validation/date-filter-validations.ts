export type DateFilterErrors = {
    start?: string;
    end?: string;
};

export const validateDateFilterRange = (startDate: Date | null, endDate: Date | null, allowFutureDates: boolean = false): DateFilterErrors | null => {
    const errors: DateFilterErrors = {};
    const now = new Date();

    // Future validation: compare just the dates
    const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

    if (!allowFutureDates && startDate && startDate >= startOfTomorrow) {
        errors.start = "Start date cannot be in the future";
    }

    if (!allowFutureDates && endDate && endDate >= startOfTomorrow) {
        errors.end = "End date cannot be in the future";
    }

    if (startDate && endDate && startDate > endDate) {
        if (!errors.start) {
            errors.start = "Start date cannot be greater than end date";
        }
    }

    if (Object.keys(errors).length > 0) {
        return errors;
    }
    return null;
};
export const validatePersonSelectorLength = (selectedIds: string[], maxLength: number) => {
    if (selectedIds.length > maxLength) {
        return `You can select up to ${maxLength} items only`;
    }
    return null;
};
