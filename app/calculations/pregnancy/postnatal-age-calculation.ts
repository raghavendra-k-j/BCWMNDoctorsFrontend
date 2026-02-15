import dayjs from "dayjs";

/**
* Postnatal Age Calculations
*
* Functions for calculating and formatting postnatal age from delivery date.
*/

/**
* Calculate postnatal age from delivery date
*
* @param deliveryDateStr - Delivery date as ISO string or common formats
* @param referenceDate - Optional date to calculate postnatal relative to (defaults to today)
* @returns Formatted postnatal age as "X weeks and Y days postnatal" or "-" if invalid
*
* @example
* calculatePostnatalAge("2025-10-01", "2025-10-25") // "3 weeks and 3 days postnatal"
*/
export function calculatePostnatalAge(deliveryDateStr: string | null | undefined, referenceDate?: Date | string): string {
    if (!deliveryDateStr) return "-";

    try {
        const deliveryDate = dayjs(deliveryDateStr);
        const today = referenceDate ? dayjs(referenceDate) : dayjs();

        if (!deliveryDate.isValid()) return "-";

        // Reset hours for accurate day difference
        const start = deliveryDate.startOf('day');
        const end = today.startOf('day');

        const diffDays = end.diff(start, 'day');

        if (diffDays < 0) return "-";

        const weeks = Math.floor(diffDays / 7);
        const days = diffDays % 7;

        if (diffDays === 0) return "0 days postnatal";
        if (weeks === 0) return `${days} days postnatal`;
        if (days === 0) return `${weeks} weeks postnatal`;

        return `${weeks} weeks and ${days} days postnatal`;
    } catch {
        return "-";
    }
}

