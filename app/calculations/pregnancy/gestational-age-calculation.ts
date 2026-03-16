import { formatLocalDateIso } from "@/core/utils/date-fmt";

/**
 * Gestational Age Calculations
 * 
 * Functions for calculating and formatting gestational age from LMP date.
 */

/**
 * Calculate gestational age from LMP date (short format)
 * 
 * @param lmpDateStr - Last Menstrual Period date as ISO string
 * @param referenceDate - Optional date to calculate GA relative to (defaults to today)
 * @returns Formatted gestational age as "Xw Yd" or "-" if invalid
 * 
 * @example
 * calculateGestationalAge("2024-01-01") // "8w 3d"
 */
export function calculateGestationalAge(lmpDateStr: string | null | undefined, referenceDate?: Date | string): string {
    if (!lmpDateStr) return "-";

    try {
        const lmpDate = new Date(lmpDateStr);
        const refDate = referenceDate ? new Date(referenceDate) : new Date();

        // Use formatLocalDateIso to ensure we're comparing based on local dates, ignoring time components
        const d1 = new Date(formatLocalDateIso(lmpDate));
        const d2 = new Date(formatLocalDateIso(refDate));

        const diffTime = d2.getTime() - d1.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return "-";

        const weeks = Math.floor(diffDays / 7);
        const days = diffDays % 7;

        if (weeks === 0 && days === 0) return "0w 0d";

        return `${weeks}w ${days}d`;
    } catch {
        return "-";
    }
}

/**
 * Format gestational age for long display
 * 
 * @param lmpDateStr - Last Menstrual Period date as ISO string
 * @param referenceDate - Optional date to calculate GA relative to (defaults to today)
 * @returns Formatted gestational age as "X Weeks Y Days" or empty string
 * 
 * @example
 * formatGestationalAgeLong("2024-01-01") // "8 Weeks 3 Days"
 */
export function formatGestationalAgeLong(lmpDateStr: string | null | undefined, referenceDate?: Date | string): string {
    if (!lmpDateStr) return "";

    try {
        const lmpDate = new Date(lmpDateStr);
        const refDate = referenceDate ? new Date(referenceDate) : new Date();

        // Use formatLocalDateIso to ensure we're comparing based on local dates, ignoring time components
        const d1 = new Date(formatLocalDateIso(lmpDate));
        const d2 = new Date(formatLocalDateIso(refDate));

        const diffTime = d2.getTime() - d1.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return "";

        const weeks = Math.floor(diffDays / 7);
        const days = diffDays % 7;

        if (weeks === 0 && days === 0) return "0 Weeks 0 Days";

        return `${weeks} Weeks ${days} Days`;
    } catch {
        return "";
    }
}
