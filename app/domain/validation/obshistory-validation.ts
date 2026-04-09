import { required } from "@/core/validation/common";
import { max, min } from '@/core/validation/string';
import { composeRules } from '@/core/validation/validator';
import {
  MAX_GRAVIDA,
  MAX_PARA,
  MAX_TERM_BIRTHS,
  MAX_PRETERM_BIRTHS,
  MAX_MISCARRIAGES,
  MAX_ABORTIONS,
  MAX_ECTOPIC,
  MAX_LIVING_CHILDREN,
  MIN_VIABLE_GESTATIONAL_AGE_WEEKS,
  MAX_GESTATIONAL_AGE_WEEKS,
  MIN_VIABLE_BIRTH_WEIGHT_GRAMS,
  MAX_BIRTH_WEIGHT_GRAMS,
  MIN_PREGNANCY_YEAR,
  MAX_YEARS_IN_FUTURE,
  HIGH_METRIC_WARNING_THRESHOLD,
  OUTCOME_MIN_LENGTH,
  OUTCOME_MAX_LENGTH,
  GESTATIONAL_AGE_TEXT_MAX_LENGTH,
  DELIVERY_MODE_MAX_LENGTH,
  RISKS_MIN_LENGTH,
  RISKS_MAX_LENGTH,
  REMARKS_MIN_LENGTH,
  REMARKS_MAX_LENGTH,
  PLAN_OF_MANAGEMENT_MIN_LENGTH,
  PLAN_OF_MANAGEMENT_MAX_LENGTH,
  EXTREMELY_LOW_BIRTH_WEIGHT,
  VERY_LOW_BIRTH_WEIGHT,
  LOW_BIRTH_WEIGHT,
  NORMAL_BIRTH_WEIGHT_MAX,
  HIGH_MACROSOMIA_THRESHOLD,
  EXTREME_MACROSOMIA_THRESHOLD,
  OTHER_COMPLICATIONS_MIN_LENGTH,
  OTHER_COMPLICATIONS_MAX_LENGTH,
  BABY_WEIGHT_WARNING_LOW_THRESHOLD,
  BABY_WEIGHT_WARNING_HIGH_THRESHOLD,
} from '../common/const/obshistory';



export function buildGravidaValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Gravida is required'));
  }
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Gravida must be a whole number';
    }
    if (num > MAX_GRAVIDA) return `Gravida cannot exceed ${MAX_GRAVIDA}`;
    return null;
  });
  return composeRules<string>(rules);
}

export function buildHighNumberWarningValidator(fieldName: string) {
  return (value: string | null) => {
    if (value === null || value === '') return null;
    const num = Number(value);
    if (!isNaN(num) && num > HIGH_METRIC_WARNING_THRESHOLD) {
      return `High ${fieldName} value detected`;
    }
    return null;
  };
}

/**
 * Validator for Para (number of births after 20 weeks gestation)
 * Medical Context:
 * - Includes live births AND stillbirths after 20 weeks
 * - Multiple births (twins) from ONE pregnancy count as ONE para
 * - Must be ≤ Gravida
 */
export function buildParaValidator(isRequired: boolean = false, gravida?: number) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Para is required'));
  }
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Para must be a whole number';
    }
    if (num > MAX_PARA) return `Para cannot exceed ${MAX_PARA}`;
    return null;
  });
  // Cross-validation with Gravida
  if (gravida !== undefined && gravida !== null) {
    rules.push((value: string | null) => {
      if (value === null || value === '') return null;
      const num = Number(value);
      if (!isNaN(num) && num > gravida) {
        return `Para (${num}) cannot exceed Gravida (${gravida})`;
      }
      return null;
    });
  }
  return composeRules<string>(rules);
}

/**
 * Validator for Term Births (deliveries at ≥37 weeks)
 * Medical Context:
 * - Full term: 39-40 weeks (optimal outcomes)
 * - Early term: 37-38 weeks
 * - Late term: 41 weeks
 */
export function buildTermBirthsValidator(isRequired: boolean = false, para?: number) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Term births is required'));
  }
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Term births must be a whole number';
    }
    if (num > MAX_TERM_BIRTHS) return `Term births cannot exceed ${MAX_TERM_BIRTHS}`;
    return null;
  });
  return composeRules<string>(rules);
}

/**
 * Validator for Preterm Births (deliveries between 20-37 weeks)
 * Medical Context:
 * - Extremely preterm: < 28 weeks
 * - Very preterm: 28-32 weeks
 * - Moderate to late preterm: 32-37 weeks
 */
export function buildPretermBirthsValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Preterm births is required'));
  }
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Preterm births must be a whole number';
    }
    if (num > MAX_PRETERM_BIRTHS) return `Preterm births cannot exceed ${MAX_PRETERM_BIRTHS}`;
    return null;
  });
  return composeRules<string>(rules);
}

/**
 * Validator for Miscarriages (pregnancy loss before 20 weeks)
 * Medical Context:
 * - Spontaneous pregnancy loss before 20 weeks gestation
 * - Includes biochemical pregnancies, early losses
 */
export function buildMiscarriagesValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Miscarriages count is required'));
  }
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Miscarriages must be a whole number';
    }

    if (num > MAX_MISCARRIAGES) return `Miscarriages cannot exceed ${MAX_MISCARRIAGES}`;
    return null;
  });
  return composeRules<string>(rules);
}

/**
 * Validator for Abortions (includes induced/therapeutic terminations)
 * Medical Context:
 * - Medical term for pregnancy ending before 20 weeks
 * - Includes elective, therapeutic, and spontaneous losses
 * - In GTPAL, often combined with miscarriages as "A"
 */
export function buildAbortionsValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Abortions count is required'));
  }
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Abortions must be a whole number';
    }
    if (num > MAX_ABORTIONS) return `Abortions cannot exceed ${MAX_ABORTIONS}`;
    return null;
  });
  return composeRules<string>(rules);
}

/**
 * Validator for Ectopic Pregnancies
 * Medical Context:
 * - Pregnancy that develops outside the uterus, most commonly in the fallopian tube
 */
export function buildEctopicValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Ectopic pregnancies count is required'));
  }
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Ectopic must be a whole number';
    }
    if (num > MAX_ECTOPIC) return `Ectopic cannot exceed ${MAX_ECTOPIC}`;
    return null;
  });
  return composeRules<string>(rules);
}

/**
 * Validator for Living Children
 * Medical Context:
 * - Current number of living children
 * - Can differ from Para (stillbirths, neonatal deaths)
 * - Multiple births count individually (twins = 2)
 */
export function buildLivingChildrenValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Living children count is required'));
  }
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Living children must be a whole number';
    }
    if (num < 0) return 'Living children cannot be negative';
    if (num > MAX_LIVING_CHILDREN) return `Living children cannot exceed ${MAX_LIVING_CHILDREN}`;
    return null;
  });
  return composeRules<string>(rules);
}

/**
 * Cross-validator for GTPAL consistency
 * Validates: Term + Preterm ≤ Para ≤ Gravida
 * Also: Term + Preterm + Abortions + Miscarriages should ≈ Gravida
 */
export function validateGTPALConsistency(
  gravida: number,
  para: number,
  termBirths: number,
  pretermBirths: number,
  abortions: number,
  miscarriages: number,
  livingChildren: number
): string | null {
  // Para cannot exceed Gravida
  if (para > gravida) {
    return `Para (${para}) cannot exceed Gravida (${gravida})`;
  }
  // Term + Preterm should equal Para (approximately)
  const totalBirths = termBirths + pretermBirths;
  if (totalBirths > para) {
    return `Term (${termBirths}) + Preterm (${pretermBirths}) births exceed Para (${para})`;
  }
  // Total pregnancies check (soft warning - may not always equal)
  const calculatedGravida = para + abortions + miscarriages;
  if (calculatedGravida > gravida) {
    return `Calculated pregnancies (Para ${para} + Abortions ${abortions} + Miscarriages ${miscarriages} = ${calculatedGravida}) exceeds reported Gravida (${gravida})`;
  }
  return null;
}

// ============================================================================
// OBSTETRIC HISTORY ROW VALIDATORS
// ============================================================================

/**
 * Validator for Pregnancy Number
 */
export function buildPregnancyNoValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Pregnancy number is required'));
  }
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Pregnancy number must be a whole number';
    }
    if (num < 1) return 'Pregnancy number must be at least 1';
    if (num > MAX_GRAVIDA) return `Pregnancy number cannot exceed ${MAX_GRAVIDA}`;
    return null;
  });
  return composeRules<string>(rules);
}

/**
 * Validator for Pregnancy Year
 * Medical Context:
 * - Year when pregnancy occurred/ended
 * - Used for historical obstetric records
 */




export function buildPregnancyYearValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Pregnancy year is required'));
  }
  rules.push((value: Date | null) => {
    if (value === null) return null;
    const year = value.getFullYear();
    const currentYear = new Date().getFullYear();
    if (year < MIN_PREGNANCY_YEAR) {
      return `Year cannot be before ${MIN_PREGNANCY_YEAR}`;
    }
    if (year > currentYear) {
      return `Year cannot be in the future`;
    }
    return null;
  });
  return composeRules<Date | null>(rules);
}

/**
 * Validator for Pregnancy Outcome
 * Medical Context:
 * - Live Birth, Stillbirth, Miscarriage, Abortion, Ectopic, Molar, etc.
 */
export function buildPregnancyOutcomeValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Pregnancy outcome is required'));
  }
  rules.push(min(OUTCOME_MIN_LENGTH, `Outcome must be at least ${OUTCOME_MIN_LENGTH} characters`));
  rules.push(max(OUTCOME_MAX_LENGTH, `Outcome must be at most ${OUTCOME_MAX_LENGTH} characters`));
  return composeRules<string>(rules);
}

/**
 * Validator for Gestational Age (text format like "38 weeks" or "38+3")
 * Medical Context:
 * - Range: 20-45 weeks (viable to medically plausible maximum)
 * - Format can be "XX weeks", "XX+X", or "XX weeks X days"
 */
export function buildGestationalAgeTextValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Gestational age is required'));
  }
  rules.push(max(GESTATIONAL_AGE_TEXT_MAX_LENGTH, `Gestational age text is too long`));
  // Try to extract and validate weeks if numeric
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    // Try to extract numeric weeks from various formats
    const weekMatch = value.match(/^(\d+)/);
    if (weekMatch) {
      const weeks = parseInt(weekMatch[1], 10);
      if (weeks < MIN_VIABLE_GESTATIONAL_AGE_WEEKS) {
        return `Gestational age (${weeks} weeks) is below viability threshold (${MIN_VIABLE_GESTATIONAL_AGE_WEEKS} weeks)`;
      }
      if (weeks > MAX_GESTATIONAL_AGE_WEEKS) {
        return `Gestational age (${weeks} weeks) exceeds maximum plausible duration (${MAX_GESTATIONAL_AGE_WEEKS} weeks)`;
      }
    }
    return null;
  });
  return composeRules<string>(rules);
}

/**
 * Validator for Gestational Age (numeric weeks)
 */
export function buildGestationalAgeWeeksValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Gestational age is required'));
  }
  rules.push((value: number | null) => {
    if (value === null) return null;
    if (value < MIN_VIABLE_GESTATIONAL_AGE_WEEKS) {
      return `Gestational age cannot be less than ${MIN_VIABLE_GESTATIONAL_AGE_WEEKS} weeks (pre-viability)`;
    }
    if (value > MAX_GESTATIONAL_AGE_WEEKS) {
      return `Gestational age cannot exceed ${MAX_GESTATIONAL_AGE_WEEKS} weeks (medically implausible)`;
    }
    return null;
  });
  return composeRules<number | null>(rules);
}

/**
 * Validator for Mode of Delivery
 */
export function buildDeliveryModeValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Delivery mode is required'));
  }
  rules.push(max(DELIVERY_MODE_MAX_LENGTH, `Delivery mode must be at most ${DELIVERY_MODE_MAX_LENGTH} characters`));
  return composeRules<string>(rules);
}

/**
 * Validator for Baby Weight (in grams)
 * Medical Context:
 * - Normal: 2500g - 4000g
 * - Low birth weight: < 2500g
 * - Macrosomia: > 4000g
 */
export function buildBabyWeightValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Baby weight is required'));
  }
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    const num = parseFloat(value);
    if (isNaN(num)) {
      return 'Baby weight must be a valid number';
    }
    if (num < MIN_VIABLE_BIRTH_WEIGHT_GRAMS) {
      return `Weight (${num}g) is below viability threshold (${MIN_VIABLE_BIRTH_WEIGHT_GRAMS}g)`;
    }
    if (num > MAX_BIRTH_WEIGHT_GRAMS) {
      return `Weight (${num}g) exceeds maximum plausible weight (${MAX_BIRTH_WEIGHT_GRAMS}g)`;
    }
    return null;
  });
  return composeRules<string>(rules);
}

/**
 * Warning validator for Baby Weight
 * Medical context:
 * - Risks mentioned: < 2.5kg or >= 3.8kg
 */
export function buildBabyWeightWarningValidator() {
  return (value: string | null) => {
    if (value === null || value === '') return null;
    const num = parseFloat(value);
    if (isNaN(num)) return null;

    if (num < BABY_WEIGHT_WARNING_LOW_THRESHOLD) {
      return `Alert: Low birth weight (< ${BABY_WEIGHT_WARNING_LOW_THRESHOLD}g)`;
    }
    if (num >= BABY_WEIGHT_WARNING_HIGH_THRESHOLD) {
      return `Alert: High birth weight (>= ${BABY_WEIGHT_WARNING_HIGH_THRESHOLD}g)`;
    }
    return null;
  };
}

/**
 * Get birth weight classification
 */
export function getBirthWeightClassification(weightGrams: number): string {
  if (weightGrams < EXTREMELY_LOW_BIRTH_WEIGHT) return 'Extremely Low Birth Weight (ELBW)';
  if (weightGrams < VERY_LOW_BIRTH_WEIGHT) return 'Very Low Birth Weight (VLBW)';
  if (weightGrams < LOW_BIRTH_WEIGHT) return 'Low Birth Weight (LBW)';
  if (weightGrams <= NORMAL_BIRTH_WEIGHT_MAX) return 'Normal Birth Weight';
  if (weightGrams <= HIGH_MACROSOMIA_THRESHOLD) return 'Macrosomia Grade I';
  if (weightGrams <= EXTREME_MACROSOMIA_THRESHOLD) return 'Macrosomia Grade II';
  return 'Macrosomia Grade III (Extreme)';
}

/**
 * Validator for Risks field
 */
export function buildRisksValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Risks information is required'));
  }
  rules.push(min(RISKS_MIN_LENGTH, `Risks must be at least ${RISKS_MIN_LENGTH} characters`));
  rules.push(max(RISKS_MAX_LENGTH, `Risks must be at most ${RISKS_MAX_LENGTH} characters`));
  return composeRules<string>(rules);
}

/**
 * Validator for Remarks field
 */
export function buildRemarksValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Remarks are required'));
  }
  rules.push(min(REMARKS_MIN_LENGTH, `Remarks must be at least ${REMARKS_MIN_LENGTH} characters`));
  rules.push(max(REMARKS_MAX_LENGTH, `Remarks must be at most ${REMARKS_MAX_LENGTH} characters`));
  return composeRules<string>(rules);
}

/**
 * Validator for Plan of Management field
 */
export function buildPlanOfManagementValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Plan of management is required'));
  }
  rules.push(min(PLAN_OF_MANAGEMENT_MIN_LENGTH, `Plan of management must be at least ${PLAN_OF_MANAGEMENT_MIN_LENGTH} characters`));
  rules.push(max(PLAN_OF_MANAGEMENT_MAX_LENGTH, `Plan of management must be at most ${PLAN_OF_MANAGEMENT_MAX_LENGTH} characters`));
  return composeRules<string>(rules);
}

export function buildOtherComplicationsValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Other complication is required'));
  }
  rules.push(min(OTHER_COMPLICATIONS_MIN_LENGTH, `Other complication must be at least ${OTHER_COMPLICATIONS_MIN_LENGTH} characters`));
  rules.push(max(OTHER_COMPLICATIONS_MAX_LENGTH, `Other complication must be at most ${OTHER_COMPLICATIONS_MAX_LENGTH} characters`));
  return composeRules<string>(rules);
}
/**
 * Validator for Number of Fetus
 * Medical Context:
 * - Singleton (1), Twins (2), Triplets (3), etc.
 * - Maximum of 10 fetuses (extremely rare beyond 8)
 */
export function buildNumberOfFetusValidator(isRequired: boolean = false) {
  const rules: any[] = [];
  if (isRequired) {
    rules.push(required('Number of fetus is required'));
  }
  rules.push((value: string | null) => {
    if (value === null || value === '') return null;
    const num = Number(value);
    if (isNaN(num) || !Number.isInteger(num)) {
      return 'Number of fetus must be a whole number';
    }
    if (num < 1) return 'Number of fetus must be at least 1';
    if (num > 10) return 'Number of fetus cannot exceed 10';
    return null;
  });
  return composeRules<string>(rules);
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get gestational age classification
 */
export function getGestationalAgeClassification(weeks: number): string {
  if (weeks < 28) return 'Extremely Preterm';
  if (weeks < 32) return 'Very Preterm';
  if (weeks < 37) return 'Moderate to Late Preterm';
  if (weeks < 39) return 'Early Term';
  if (weeks <= 40) return 'Full Term';
  if (weeks <= 41) return 'Late Term';
  return 'Post-term';
}

