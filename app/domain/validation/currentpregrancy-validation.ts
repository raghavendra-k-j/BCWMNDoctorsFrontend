import { formatDate } from '@/core/utils/date-fmt';
import {
    PREGNANCY_OUTCOME_MIN_LENGTH,
    PREGNANCY_OUTCOME_MAX_LENGTH,
    MAX_LMP_MONTHS_IN_PAST,
    MIN_PREGNANCY_DURATION_DAYS,
    MAX_PREGNANCY_DURATION_DAYS,
    EXTENDED_MAX_PREGNANCY_DURATION_DAYS,
    SCAN_EDD_VARIANCE_DAYS,
    EXTENDED_MIN_PREGNANCY_DURATION_DAYS,
} from '../common/const/currentpregancy-const';

import { required } from "@/core/validation/common";
import { validDate } from "@/core/validation/date";
import { max, min } from '@/core/validation/string';
import { composeRules } from '@/core/validation/validator';



// ============================================================================
// HELPERS
// ============================================================================

/**
 * Normalizes a date to midnight (00:00:00.000) to ensure time-agnostic comparisons.
 */
function normalizeToMidnight(date: Date): Date {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
}

/**
 * Calculates the absolute difference in days between two dates.
 * Resets both dates to midnight first to ensure accurate day-based subtraction.
 */
function differenceInDays(date1: Date, date2: Date): number {
    const d1 = normalizeToMidnight(date1);
    const d2 = normalizeToMidnight(date2);
    const diffInMs = Math.abs(d1.getTime() - d2.getTime());
    return Math.floor(diffInMs / (1000 * 60 * 60 * 24));
}

export function buildLmpDateValidator(
    isRequired: boolean = false,
    regDate?: Date | null,
    outcomeDate?: Date | null,
    outcomeName?: string | null
) {
    const rules: any[] = [];

    if (isRequired) {
        rules.push(required('Last Menstrual Period date is required'));
    }

    rules.push(validDate('LMP must be a valid date'));

    // LMP must be in the past (cannot be in future relative to real time)
    rules.push((value: Date | null) => {
        if (value === null) return null;
        const normalizedValue = normalizeToMidnight(value);
        const normalizedToday = normalizeToMidnight(new Date());

        if (normalizedValue > normalizedToday) {
            return 'LMP date cannot be in the future';
        }
        return null;
    });

    // If Registration Date is available, check against it
    if (regDate) {
        rules.push((value: Date | null) => {
            if (value === null) return null;
            const normalizedValue = normalizeToMidnight(value);
            const normalizedRegDate = normalizeToMidnight(regDate);

            if (normalizedValue > normalizedRegDate) {
                return `LMP cannot be after registration date (${formatDate(regDate)})`;
            }
            return null;
        });
    }

    // LMP must be before outcome date (Delivery/Termination/Miscarriage)
    if (outcomeDate) {
        rules.push((value: Date | null) => {
            if (value === null) return null;
            const normalizedValue = normalizeToMidnight(value);
            const normalizedOutcomeDate = normalizeToMidnight(outcomeDate);

            if (normalizedValue >= normalizedOutcomeDate) {
                const label = outcomeName ? outcomeName : "Pregnancy outcome";
                return `LMP must be before ${label.toLowerCase()}`;
            }
            return null;
        });
    }

    // LMP should not be more than 42 weeks (294 days) ago
    rules.push((value: Date | null) => {
        if (value === null) return null;

        const diffDays = differenceInDays(new Date(), value);

        if (diffDays > 294) {
            return 'LMP is more than 42 weeks ago. Please verify.';
        }
        return null;
    });

    return composeRules<Date | null>(rules);
}

export function buildEddDateValidator(
    isRequired: boolean = false,
    lmpDate?: Date | null
) {
    const rules: any[] = [];

    if (isRequired) {
        rules.push(required('Estimated Due Date is required'));
    }

    rules.push(validDate('EDD must be a valid date'));

    // EDD should not be too far in the future (max 294 days from today)
    rules.push((value: Date | null) => {
        if (value === null) return null;

        const normalizedValue = normalizeToMidnight(value);
        const maxFutureDate = normalizeToMidnight(new Date());
        maxFutureDate.setDate(maxFutureDate.getDate() + 294);

        if (normalizedValue > maxFutureDate) {
            return `EDD cannot be more than 42 weeks in the future (${formatDate(maxFutureDate)})`;
        }
        return null;
    });

    return composeRules<Date | null>(rules);
}

export function buildScanEddDateValidator(
    isRequired: boolean = false,
    eddDate?: Date | null
) {
    const rules: any[] = [];

    if (isRequired) {
        rules.push(required('Scan EDD is required'));
    }

    rules.push(validDate('Scan EDD must be a valid date'));

    // Scan EDD should not be too far in the future (max 294 days)
    rules.push((value: Date | null) => {
        if (value === null) return null;

        const normalizedValue = normalizeToMidnight(value);
        const maxFutureDate = normalizeToMidnight(new Date());
        maxFutureDate.setDate(maxFutureDate.getDate() + 294);

        if (normalizedValue > maxFutureDate) {
            return `Scan EDD cannot be more than 42 weeks in the future`;
        }
        return null;
    });

    return composeRules<Date | null>(rules);
}

export function checkScanEddVariance(scanEdd: Date | null, edd: Date | null): string | null {
    if (!scanEdd || !edd) return null;

    const diffInDays = differenceInDays(scanEdd, edd);

    if (diffInDays > SCAN_EDD_VARIANCE_DAYS) {
        //    return `Scan EDD differs significantly from calculated EDD.`;
        return `Scan EDD does not match LMP-based EDD`;
    }

    return null;
}

export function buildPregnancyEndDateValidator(
    isRequired: boolean = false,
    lmpDate?: Date | null,
    eddDate?: Date | null,
    outcome?: string | null
) {
    const label = outcome ? (["Delivery", "Termination", "Miscarriage"].includes(outcome) ? `${outcome} Date` : "Pregnancy end date") : "Pregnancy end date";
    const rules: any[] = [];

    if (isRequired) {
        rules.push(required(`${label} is required`));
    }

    rules.push(validDate(`${label} must be a valid date`));

    rules.push((value: Date | null) => {
        if (value === null) return null;
        const normalizedValue = normalizeToMidnight(value);
        const normalizedToday = normalizeToMidnight(new Date());

        if (normalizedValue > normalizedToday) {
            return `${label} cannot be in the future`;
        }
        return null;
    });

    if (lmpDate) {
        rules.push((value: Date | null) => {
            if (!value || !lmpDate) return null;

            const diffDays = differenceInDays(value, lmpDate);
            const diffWeeks = Math.floor(diffDays / 7);

            if (outcome === 'Termination' || outcome === 'Miscarriage') {
                if (diffDays > 168) { // 24 weeks * 7 days
                    return `${outcome} must occur before 24 weeks. This record shows ${diffWeeks} weeks.`;
                }
            } else if (outcome === 'Delivery') {
                if (diffDays < 168) {
                    return `Delivery typically occurs after 24 weeks. This record shows ${diffWeeks} weeks.`;
                }
            }

            const normalizedValue = normalizeToMidnight(value);
            const normalizedLmp = normalizeToMidnight(lmpDate);
            if (normalizedValue <= normalizedLmp) {
                return `${label} cannot be before or on the Last Menstrual Period (LMP) date (${formatDate(lmpDate)})`;
            }
            return null;
        });
    }

    return composeRules<Date | null>(rules);
}

export function buildPregnancyOutcomeValidator(
    isRequired: boolean = false
) {
    const rules: any[] = [];

    if (isRequired) {
        rules.push(required('Pregnancy outcome is required'));
    }

    rules.push(
        min(PREGNANCY_OUTCOME_MIN_LENGTH, `Pregnancy outcome must be at least {{min}} characters`)
    );

    rules.push(
        max(PREGNANCY_OUTCOME_MAX_LENGTH, `Pregnancy outcome must be at most {{max}} characters`)
    );

    return composeRules<string | null>(rules);
}

export function buildGestationalAgeValidator(
    isRequired: boolean = false,
    outcome?: string | null
) {
    const rules: any[] = [];

    if (isRequired) {
        rules.push(required('Gestational age is required'));
    }

    // Helper to extract weeks from string formats like "20w 4d" or "20+4"
    const getWeeks = (val: string | number | null): number | null => {
        if (val === null || val === undefined) return null;
        if (typeof val === 'number') return val;
        const match = val.match(/^(\d+)/);
        return match ? parseInt(match[1], 10) : null;
    };

    // Gestational age should be between 4-42 weeks
    rules.push((value: string | number | null) => {
        const weeks = getWeeks(value);
        if (weeks === null) return null;

        if (weeks < 4) {
            return 'Gestational age cannot be less than 4 weeks';
        }
        if (weeks > 42) {
            return 'Gestational age cannot exceed 42 weeks';
        }

        // Outcome-specific validation (24-week threshold)
        if (outcome === 'Termination' || outcome === 'Miscarriage') {
            if (weeks > 24) {
                return `${outcome} must occur at or before 24 weeks gestation (Current: ${weeks}w)`;
            }
        } else if (outcome === 'Delivery') {
            if (weeks < 24) {
                return `Delivery typically occurs after 24 weeks gestation (Current: ${weeks}w)`;
            }
        }

        return null;
    });

    return composeRules<string | number | null>(rules);
}

export function buildBirthWeightValidator(
    isRequired: boolean = false
) {
    const rules: any[] = [];

    if (isRequired) {
        rules.push(required('Birth weight is required'));
    }

    // Birth weight should be between 300g-7000g (reasonable medical range)
    rules.push((value: number | null) => {
        if (value === null) return null;
        if (value < 300) {
            return 'Birth weight cannot be less than 300g (below viability threshold)';
        }
        if (value > 7000) {
            return 'Birth weight cannot exceed 7000g (medically implausible)';
        }
        return null;
    });

    return composeRules<number | null>(rules);
}