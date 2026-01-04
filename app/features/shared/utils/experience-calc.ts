/**
 * Calculates experience in years and months from a start date to today.
 */
export function calculateExperience(startDate: Date): { years: number; months: number } {
    const today = new Date();
    const start = new Date(startDate);

    let years = today.getFullYear() - start.getFullYear();
    let months = today.getMonth() - start.getMonth();

    if (today.getDate() < start.getDate()) {
        months--;
    }

    if (months < 0) {
        years--;
        months += 12;
    }

    if (years < 0) {
        years = 0;
        months = 0;
    }

    return { years, months };
}

/**
 * Formats experience into a readable string.
 * Long: "1 year 2 months", Short: "1y 2m"
 */
export function formatExperience(
    experience: { years: number; months: number },
    options?: { isShort?: boolean }
): string {
    const { years, months } = experience;
    const isShort = options?.isShort ?? false;

    const parts: string[] = [];

    if (isShort) {
        if (years > 0) parts.push(`${years}y`);
        if (months > 0) parts.push(`${months}m`);
        return parts.length > 0 ? parts.join(' ') : '0m';
    }

    if (years > 0) parts.push(years === 1 ? '1 year' : `${years} years`);
    if (months > 0) parts.push(months === 1 ? '1 month' : `${months} months`);
    return parts.length > 0 ? parts.join(' ') : '0 months';
}

/**
 * Calculates and formats experience from a start date.
 */
export function calculateAndFormatExperience(
    startDate: Date,
    options?: { isShort?: boolean }
): string {
    return formatExperience(calculateExperience(startDate), options);
}
