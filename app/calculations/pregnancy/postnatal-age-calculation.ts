import dayjs from "dayjs";
import { formatLocalDateIso } from "@/core/utils/date-fmt";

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
        const deliveryDateObj = new Date(deliveryDateStr);
        if (isNaN(deliveryDateObj.getTime())) return "-";

        const refDateObj = referenceDate ? (typeof referenceDate === 'string' ? new Date(referenceDate) : referenceDate) : new Date();
        if (isNaN(refDateObj.getTime())) return "-";

        // Normalize to local ISO string (YYYY-MM-DD) to ignore time
        const deliveryNormalized = formatLocalDateIso(deliveryDateObj);
        const refNormalized = formatLocalDateIso(refDateObj);

        // Convert back to dayjs for difference calculation
        const start = dayjs(deliveryNormalized);
        const end = dayjs(refNormalized);

        const diffDays = end.diff(start, 'day');

        if (diffDays < 0) return "-";

        const weeks = Math.floor(diffDays / 7);
        const days = diffDays % 7;

        if (diffDays === 0) return "0 days ";
        if (weeks === 0) return `${days} days `;
        if (days === 0) return `${weeks} weeks `;

        return `${weeks} weeks and ${days} days `;
    } catch {
        return "-";
    }
}

