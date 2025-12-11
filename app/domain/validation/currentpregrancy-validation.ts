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



export function buildLmpDateValidator(isRequired: boolean = false) {
    const rules: any[] = [];

    if (isRequired) {
        rules.push(required('Last Menstrual Period date is required'));
    }

    rules.push(validDate('LMP must be a valid date'));

    // LMP must be in the past
    rules.push((value: Date | null) => {
        if (value === null) return null;
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        
        if (value > today) {
            return 'LMP date cannot be in the future';
        }
        return null;
    });

    // LMP should not be more than 12 months ago (for active pregnancy tracking)
    const maxPastDate = new Date();
    maxPastDate.setMonth(maxPastDate.getMonth() - MAX_LMP_MONTHS_IN_PAST);
    maxPastDate.setHours(0, 0, 0, 0);

    rules.push((value: Date | null) => {
        if (value === null) return null;
        if (value < maxPastDate) {
            return `LMP date cannot be more than ${MAX_LMP_MONTHS_IN_PAST} months ago (${formatDate(maxPastDate)})`;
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

    // EDD should not be too far in the future (max ~44 weeks from today)
    const maxFutureDate = new Date();
    maxFutureDate.setDate(maxFutureDate.getDate() + EXTENDED_MAX_PREGNANCY_DURATION_DAYS);
    maxFutureDate.setHours(23, 59, 59, 999);

    rules.push((value: Date | null) => {
        if (value === null) return null;
        if (value > maxFutureDate) {
            return `EDD cannot be more than ${Math.floor(EXTENDED_MAX_PREGNANCY_DURATION_DAYS / 7)} weeks in the future (${formatDate(maxFutureDate)})`;
        }
        return null;
    });

    // Cross-validation with LMP date
    if (lmpDate) {
        const minEddFromLmp = new Date(lmpDate);
        minEddFromLmp.setDate(minEddFromLmp.getDate() + MIN_PREGNANCY_DURATION_DAYS);

        const maxEddFromLmp = new Date(lmpDate);
        maxEddFromLmp.setDate(maxEddFromLmp.getDate() + MAX_PREGNANCY_DURATION_DAYS);

        rules.push((value: Date | null) => {
            if (value === null) return null;

            if (value < minEddFromLmp) {
                return `EDD is too early. Based on LMP (${formatDate(lmpDate)}), EDD should be after ${formatDate(minEddFromLmp)} (37 weeks)`;
            }

            if (value > maxEddFromLmp) {
                return `EDD is too late. Based on LMP (${formatDate(lmpDate)}), EDD should be before ${formatDate(maxEddFromLmp)} (42 weeks)`;
            }

            return null;
        });
    }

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

    // Scan EDD should not be too far in the future
    const maxFutureDate = new Date();
    maxFutureDate.setDate(maxFutureDate.getDate() + EXTENDED_MAX_PREGNANCY_DURATION_DAYS);
    maxFutureDate.setHours(23, 59, 59, 999);

    rules.push((value: Date | null) => {
        if (value === null) return null;
        if (value > maxFutureDate) {
            return `Scan EDD cannot be more than ${Math.floor(EXTENDED_MAX_PREGNANCY_DURATION_DAYS / 7)} weeks in the future`;
        }
        return null;
    });

    // Cross-validation with calculated EDD
    if (eddDate) {
        rules.push((value: Date | null) => {
            if (value === null) return null;

            const diffInMs = Math.abs(value.getTime() - eddDate.getTime());
            const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

            if (diffInDays > SCAN_EDD_VARIANCE_DAYS) {
                return `Scan EDD differs significantly from calculated EDD (${diffInDays} days). Expected within ±${SCAN_EDD_VARIANCE_DAYS} days of ${formatDate(eddDate)}`;
            }

            return null;
        });
    }

    return composeRules<Date | null>(rules);
}

export function buildPregnancyEndDateValidator(
    isRequired: boolean = false,
    lmpDate?: Date | null,
    eddDate?: Date | null
) {
    const rules: any[] = [];

    if (isRequired) {
        rules.push(required('Pregnancy end date is required'));
    }

    rules.push(validDate('Pregnancy end date must be a valid date'));

    // All other validations removed - any date can be selected

    return composeRules<Date | null>(rules);
}
// export function buildPregnancyEndDateValidator(
//     isRequired: boolean = false,
//     lmpDate?: Date | null,
//     eddDate?: Date | null
// ) {
//     const rules: any[] = [];

//     if (isRequired) {
//         rules.push(required('Pregnancy end date is required'));
//     }

//     rules.push(validDate('Pregnancy end date must be a valid date'));

//     // Must be in the past
//     rules.push((value: Date | null) => {
//         if (value === null) return null;
//         const today = new Date();
//         today.setHours(23, 59, 59, 999);
        
//         if (value > today) {
//             return 'Pregnancy end date cannot be in the future';
//         }
//         return null;
//     });

//     // Cross-validation with LMP
//     if (lmpDate) {
//         // End date must be after LMP
//         rules.push((value: Date | null) => {
//             if (value === null) return null;
//             if (value < lmpDate) {
//                 return `Pregnancy end date must be after LMP date (${formatDate(lmpDate)})`;
//             }
//             return null;
//         });

//         // End date should be within reasonable pregnancy duration from LMP
//         // Minimum: ~22 weeks (viability threshold)
//         const minEndDate = new Date(lmpDate);
//         minEndDate.setDate(minEndDate.getDate() + EXTENDED_MIN_PREGNANCY_DURATION_DAYS);

//         // Maximum: ~44 weeks (extended post-term)
//         const maxEndDate = new Date(lmpDate);
//         maxEndDate.setDate(maxEndDate.getDate() + EXTENDED_MAX_PREGNANCY_DURATION_DAYS);

//         rules.push((value: Date | null) => {
//             if (value === null) return null;

//             const durationInMs = value.getTime() - lmpDate.getTime();
//             const durationInDays = Math.floor(durationInMs / (1000 * 60 * 60 * 24));
//             const durationInWeeks = Math.floor(durationInDays / 7);

//             if (value < minEndDate) {
//                 return `Pregnancy duration is too short (${durationInWeeks} weeks). Minimum viable duration is ${Math.floor(EXTENDED_MIN_PREGNANCY_DURATION_DAYS / 7)} weeks from LMP`;
//             }

//             if (value > maxEndDate) {
//                 return `Pregnancy duration is too long (${durationInWeeks} weeks). Maximum expected duration is ${Math.floor(EXTENDED_MAX_PREGNANCY_DURATION_DAYS / 7)} weeks from LMP`;
//             }

//             return null;
//         });
//     }

//     // Cross-validation with EDD
//     if (eddDate) {
//         // End date should be reasonably close to EDD (±3 weeks is normal variation)
//         const minEndDate = new Date(eddDate);
//         minEndDate.setDate(minEndDate.getDate() - 21); // 3 weeks before EDD

//         const maxEndDate = new Date(eddDate);
//         maxEndDate.setDate(maxEndDate.getDate() + 21); // 3 weeks after EDD

//         rules.push((value: Date | null) => {
//             if (value === null) return null;

//             if (value < minEndDate || value > maxEndDate) {
//                 const diffInMs = Math.abs(value.getTime() - eddDate.getTime());
//                 const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
                
//                 return `Pregnancy end date (${formatDate(value)}) is ${diffInDays} days from EDD (${formatDate(eddDate)}). Expected within 3 weeks of EDD`;
//             }

//             return null;
//         });
//     }

//     return composeRules<Date | null>(rules);
// }
// export function buildPregnancyEndDateValidator(
//     isRequired: boolean = false
// ) {
//     return composeRules<string>([]);
// }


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

    return composeRules<string>(rules);
}

export function buildGestationalAgeValidator(
    isRequired: boolean = false
) {
    const rules: any[] = [];

    if (isRequired) {
        rules.push(required('Gestational age is required'));
    }

    // Gestational age should be between 20-45 weeks (reasonable medical range)
    rules.push((value: number | null) => {
        if (value === null) return null;
        if (value < 20) {
            return 'Gestational age cannot be less than 20 weeks (pre-viability)';
        }
        if (value > 45) {
            return 'Gestational age cannot exceed 45 weeks (medically implausible)';
        }
        return null;
    });

    return composeRules<number | null>(rules);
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