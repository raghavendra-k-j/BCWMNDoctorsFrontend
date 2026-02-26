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
