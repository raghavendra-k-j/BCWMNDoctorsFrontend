
export const MAX_GRAVIDA = 20; // Rare but documented cases exist of 20+ pregnancies
export const MAX_PARA = 20;
export const MAX_TERM_BIRTHS = 20;
export const MAX_PRETERM_BIRTHS = 20;
export const MAX_MISCARRIAGES = 20;
export const MAX_ABORTIONS = 20;
export const MAX_ECTOPIC = 20;
export const MAX_LIVING_CHILDREN = 20;
export const HIGH_METRIC_WARNING_THRESHOLD = 9; // Show a warning if metric is unusually high


export const MIN_VIABLE_GESTATIONAL_AGE_WEEKS = 20; // Lower bound for recording
export const MIN_TERM_GESTATIONAL_AGE_WEEKS = 37;
export const FULL_TERM_START_WEEKS = 39;
export const FULL_TERM_END_WEEKS = 40;
export const LATE_TERM_WEEKS = 41;
export const POST_TERM_WEEKS = 42;
export const MAX_GESTATIONAL_AGE_WEEKS = 45; // Medically implausible beyond this


export const MIN_VIABLE_BIRTH_WEIGHT_GRAMS = 300; // Below viability threshold
export const EXTREMELY_LOW_BIRTH_WEIGHT = 1000;
export const VERY_LOW_BIRTH_WEIGHT = 1500;
export const LOW_BIRTH_WEIGHT = 2500;
export const NORMAL_BIRTH_WEIGHT_MIN = 2500;
export const NORMAL_BIRTH_WEIGHT_MAX = 4000;
export const MACROSOMIA_THRESHOLD = 4000;
export const HIGH_MACROSOMIA_THRESHOLD = 4500;
export const EXTREME_MACROSOMIA_THRESHOLD = 5000;
export const BABY_WEIGHT_WARNING_LOW_THRESHOLD = 2500; // Grams
export const BABY_WEIGHT_WARNING_HIGH_THRESHOLD = 3800; // Grams
export const MAX_BIRTH_WEIGHT_GRAMS = 7000; // Medically implausible beyond this

// Pregnancy Year Constraints
export const MIN_PREGNANCY_YEAR = 1900;
export const MAX_YEARS_IN_FUTURE = 1; // Allow current year + 1 for edge cases

// Text Field Limits
export const OUTCOME_MIN_LENGTH = 2;
export const OUTCOME_MAX_LENGTH = 2000;
export const GESTATIONAL_AGE_TEXT_MAX_LENGTH = 20; // e.g., "38 weeks 3 days"
export const DELIVERY_MODE_MAX_LENGTH = 100;
export const RISKS_MIN_LENGTH = 2;
export const RISKS_MAX_LENGTH = 1000;
export const REMARKS_MIN_LENGTH = 2;
export const REMARKS_MAX_LENGTH = 500;

// Other complications free-text input
export const OTHER_COMPLICATIONS_MIN_LENGTH = 2;
export const OTHER_COMPLICATIONS_MAX_LENGTH = 70;

// Plan of Management free-text input
export const PLAN_OF_MANAGEMENT_MIN_LENGTH = 2;
export const PLAN_OF_MANAGEMENT_MAX_LENGTH = 100;

export const BABY_WEIGHT_MIN_GRAMS = 0;

