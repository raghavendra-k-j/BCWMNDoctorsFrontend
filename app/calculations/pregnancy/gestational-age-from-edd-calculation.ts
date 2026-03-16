import { formatLocalDateIso } from "@/core/utils/date-fmt";

/**
 * Gestational Age from EDD Calculation
 * 
 * Calculate gestational age based on EDD (Estimated Due Date) instead of LMP.
 * This is useful when Scan EDD is available and more accurate than LMP-based calculations.
 */

/**
 * Calculate gestational age from EDD (Estimated Due Date)
 * 
 * Standard pregnancy is 280 days (40 weeks) from LMP to EDD.
 * So GA = 40 weeks - (weeks remaining until EDD)
 * 
 * @param eddDateStr - Estimated Due Date as ISO string
 * @param referenceDate - Optional date to calculate GA relative to (defaults to today)
 * @returns Formatted gestational age as "Xw Yd" or "-" if invalid
 * 
 * @example
 * calculateGestationalAgeFromEDD("2024-10-01") // "32w 5d"
 */
export function calculateGestationalAgeFromEDD(eddDateStr: string | null | undefined, referenceDate?: Date | string): string {
    if (!eddDateStr) return "-";

    try {
        const eddDate = new Date(eddDateStr);
        const refDate = referenceDate ? new Date(referenceDate) : new Date();

        // Use formatLocalDateIso to ensure we're comparing based on local dates, ignoring time components
        const d1 = new Date(formatLocalDateIso(eddDate));
        const d2 = new Date(formatLocalDateIso(refDate));

        // Calculate days until EDD
        const diffTime = d1.getTime() - d2.getTime();
        const daysUntilEDD = Math.round(diffTime / (1000 * 60 * 60 * 24));

        // If EDD is in the past, pregnancy is complete
        if (daysUntilEDD < 0) {
            // Calculate how many days past EDD
            const daysPastEDD = Math.abs(daysUntilEDD);
            const weeks = 40 + Math.floor(daysPastEDD / 7);
            const days = daysPastEDD % 7;
            return `${weeks}w ${days}d`;
        }

        // Standard pregnancy is 280 days (40 weeks)
        const totalPregnancyDays = 280;
        const currentDays = totalPregnancyDays - daysUntilEDD;

        if (currentDays < 0) return "-";

        const weeks = Math.floor(currentDays / 7);
        const days = currentDays % 7;

        if (weeks === 0 && days === 0) return "0w 0d";

        return `${weeks}w ${days}d`;
    } catch {
        return "-";
    }
}

/**
 * Format gestational age from EDD for long display
 * 
 * @param eddDateStr - Estimated Due Date as ISO string
 * @param referenceDate - Optional date to calculate GA relative to (defaults to today)
 * @returns Formatted gestational age as "X Weeks Y Days" or empty string
 * 
 * @example
 * formatGestationalAgeFromEDDLong("2024-10-01") // "32 Weeks 5 Days"
 */
export function formatGestationalAgeFromEDDLong(eddDateStr: string | null | undefined, referenceDate?: Date | string): string {
    if (!eddDateStr) return "";

    try {
        const eddDate = new Date(eddDateStr);
        const refDate = referenceDate ? new Date(referenceDate) : new Date();

        // Use formatLocalDateIso to ensure we're comparing based on local dates, ignoring time components
        const d1 = new Date(formatLocalDateIso(eddDate));
        const d2 = new Date(formatLocalDateIso(refDate));

        // Calculate days until EDD
        const diffTime = d1.getTime() - d2.getTime();
        const daysUntilEDD = Math.round(diffTime / (1000 * 60 * 60 * 24));

        // If EDD is in the past, pregnancy is complete
        if (daysUntilEDD < 0) {
            const daysPastEDD = Math.abs(daysUntilEDD);
            const weeks = 40 + Math.floor(daysPastEDD / 7);
            const days = daysPastEDD % 7;
            return `${weeks} Weeks ${days} Days`;
        }

        // Standard pregnancy is 280 days (40 weeks)
        const totalPregnancyDays = 280;
        const currentDays = totalPregnancyDays - daysUntilEDD;

        if (currentDays < 0) return "";

        const weeks = Math.floor(currentDays / 7);
        const days = currentDays % 7;

        if (weeks === 0 && days === 0) return "0 Weeks 0 Days";

        return `${weeks} Weeks ${days} Days`;
    } catch {
        return "";
    }
}
