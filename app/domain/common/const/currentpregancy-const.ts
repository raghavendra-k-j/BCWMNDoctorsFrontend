// Pregnancy Outcome Constants
export const PREGNANCY_OUTCOME_MIN_LENGTH = 2;
export const PREGNANCY_OUTCOME_MAX_LENGTH = 100;

// Date Range Constants (in days)
// Standard pregnancy duration is 280 days (40 weeks) from LMP
export const STANDARD_PREGNANCY_DURATION_DAYS = 280;

// Typical pregnancy range: 37-42 weeks (259-294 days)
export const MIN_PREGNANCY_DURATION_DAYS = 259; // 37 weeks
export const MAX_PREGNANCY_DURATION_DAYS = 294; // 42 weeks

// Extended range for high-risk cases
export const EXTENDED_MIN_PREGNANCY_DURATION_DAYS = 154; // ~22 weeks (viability threshold)
export const EXTENDED_MAX_PREGNANCY_DURATION_DAYS = 308; // ~44 weeks

// Maximum reasonable time in the past for LMP (e.g., 12 months)
export const MAX_LMP_MONTHS_IN_PAST = 12;

// EDD (Estimated Due Date) typically calculated as LMP + 280 days
// Scan EDD can vary ±2 weeks from calculated EDD
export const SCAN_EDD_VARIANCE_DAYS = 14;

// Common pregnancy outcomes
export const PREGNANCY_OUTCOMES = [
    "Live Birth",
    "Stillbirth",
    "Miscarriage",
    "Abortion",
    "Ectopic Pregnancy",
    "Molar Pregnancy",
    "Ongoing",
] as const;

export type PregnancyOutcomeType = typeof PREGNANCY_OUTCOMES[number];