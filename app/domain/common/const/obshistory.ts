// ============================================================================
// OBSTETRIC HISTORY CONSTANTS
// ============================================================================

// GTPAL Summary Field Limits
export const MAX_GRAVIDA = 30; // Rare but documented cases exist of 20+ pregnancies
export const MAX_PARA = 25;
export const MAX_TERM_BIRTHS = 20;
export const MAX_PRETERM_BIRTHS = 20;
export const MAX_MISCARRIAGES = 20;
export const MAX_ABORTIONS = 20;
export const MAX_LIVING_CHILDREN = 30;

// Gestational Age (in weeks)
// - Viability threshold: ~22-24 weeks (varies by institution)
// - Extremely preterm: < 28 weeks
// - Very preterm: 28-32 weeks
// - Moderate preterm: 32-37 weeks
// - Early term: 37-38 weeks
// - Full term: 39-40 weeks
// - Late term: 41 weeks
// - Post-term: 42+ weeks
export const MIN_VIABLE_GESTATIONAL_AGE_WEEKS = 20; // Lower bound for recording
export const MIN_TERM_GESTATIONAL_AGE_WEEKS = 37;
export const FULL_TERM_START_WEEKS = 39;
export const FULL_TERM_END_WEEKS = 40;
export const LATE_TERM_WEEKS = 41;
export const POST_TERM_WEEKS = 42;
export const MAX_GESTATIONAL_AGE_WEEKS = 45; // Medically implausible beyond this

// Birth Weight (in grams)
// - Micro-preemie: < 800g
// - Extremely low birth weight (ELBW): < 1000g
// - Very low birth weight (VLBW): < 1500g
// - Low birth weight (LBW): < 2500g
// - Normal birth weight: 2500g - 4000g
// - Macrosomia Grade I: 4000g - 4499g
// - Macrosomia Grade II: 4500g - 4999g
// - Macrosomia Grade III: ≥ 5000g
export const MIN_VIABLE_BIRTH_WEIGHT_GRAMS = 300; // Below viability threshold
export const EXTREMELY_LOW_BIRTH_WEIGHT = 1000;
export const VERY_LOW_BIRTH_WEIGHT = 1500;
export const LOW_BIRTH_WEIGHT = 2500;
export const NORMAL_BIRTH_WEIGHT_MIN = 2500;
export const NORMAL_BIRTH_WEIGHT_MAX = 4000;
export const MACROSOMIA_THRESHOLD = 4000;
export const HIGH_MACROSOMIA_THRESHOLD = 4500;
export const EXTREME_MACROSOMIA_THRESHOLD = 5000;
export const MAX_BIRTH_WEIGHT_GRAMS = 7000; // Medically implausible beyond this

// Pregnancy Year Constraints
export const MIN_PREGNANCY_YEAR = 1900;
export const MAX_YEARS_IN_FUTURE = 1; // Allow current year + 1 for edge cases

// Text Field Limits
export const OUTCOME_MIN_LENGTH = 2;
export const OUTCOME_MAX_LENGTH = 100;
export const GESTATIONAL_AGE_TEXT_MAX_LENGTH = 20; // e.g., "38 weeks 3 days"
export const DELIVERY_MODE_MAX_LENGTH = 100;
export const RISKS_MIN_LENGTH = 2;
export const RISKS_MAX_LENGTH = 1000;
export const REMARKS_MIN_LENGTH = 2;
export const REMARKS_MAX_LENGTH = 2000;

// Common Pregnancy Outcomes
export const PREGNANCY_OUTCOMES = [
  'Live Birth',
  'Stillbirth',
  'Miscarriage',
  'Spontaneous Abortion',
  'Induced Abortion',
  'Therapeutic Abortion',
  'Ectopic Pregnancy',
  'Molar Pregnancy',
  'Preterm Birth',
  'Term Birth',
] as const;

// Common Delivery Modes
export const DELIVERY_MODES = [
  'Normal Vaginal Delivery (NVD)',
  'Spontaneous Vaginal Delivery (SVD)',
  'Assisted Vaginal Delivery',
  'Vacuum Extraction',
  'Forceps Delivery',
  'Cesarean Section (C-Section)',
  'Emergency Cesarean Section',
  'Elective Cesarean Section',
  'VBAC (Vaginal Birth After Cesarean)',
  'Breech Delivery',
  'Water Birth',
] as const;