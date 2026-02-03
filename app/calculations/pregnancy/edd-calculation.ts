/**
 * EDD (Estimated Due Date) Calculations
 * 
 * Functions for calculating and managing estimated due dates.
 */

/**
 * Calculate EDD (Estimated Due Date) from LMP using Naegele's rule
 * 
 * @param lmpDate - Last Menstrual Period date
 * @returns EDD date (LMP + 280 days)
 * 
 * @example
 * calculateEDDFromLMP(new Date("2024-01-01")) // Date for 2024-10-07
 */
export function calculateEDDFromLMP(lmpDate: Date): Date {
    const edd = new Date(lmpDate);
    edd.setDate(edd.getDate() + 280); // Standard 280 days (40 weeks)
    return edd;
}

/**
 * Determine which EDD to display (Scan EDD takes priority over calculated EDD)
 * 
 * @param eddDate - Calculated EDD from LMP
 * @param scanEDD - EDD from ultrasound scan
 * @returns The EDD to display (Scan EDD if available, otherwise calculated EDD)
 * 
 * @example
 * getDisplayEDD("2024-10-01", "2024-10-05") // "2024-10-05"
 * getDisplayEDD("2024-10-01", null) // "2024-10-01"
 */
export function getDisplayEDD(eddDate: string | null | undefined, scanEDD: string | null | undefined): string | null {
    return scanEDD || eddDate || null;
}
