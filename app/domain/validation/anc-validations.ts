import {
  VISIT_TYPE_MIN_LENGTH,
  VISIT_TYPE_MAX_LENGTH,
  SEEN_BY_MIN_LENGTH,
  SEEN_BY_MAX_LENGTH,
  BP_SYSTOLIC_MIN_VALUE,
  BP_SYSTOLIC_MAX_VALUE,
  BP_DIASTOLIC_MIN_VALUE,
  BP_DIASTOLIC_MAX_VALUE,
  PULSE_MIN_VALUE,
  PULSE_MAX_VALUE,
  HEIGHT_MIN_VALUE,
  HEIGHT_MAX_VALUE,
  GEST_AGE_WEEKS_MIN_LENGTH,
  GEST_AGE_WEEKS_MAX_LENGTH,
  GEST_AGE_DAYS_MIN_LENGTH,
  GEST_AGE_DAYS_MAX_LENGTH,
  SFH_MIN_LENGTH,
  SFH_MAX_LENGTH,
  PRESENTATION_MIN_LENGTH,
  PRESENTATION_MAX_LENGTH,
  FETAL_HEART_MIN_LENGTH,
  FETAL_HEART_MAX_LENGTH,
  COMPLAINTS_MIN_LENGTH,
  COMPLAINTS_MAX_LENGTH,
  RISKS_MIN_LENGTH,
  RISKS_MAX_LENGTH,
  PLAN_OF_MANAGEMENT_MIN_LENGTH,
  PLAN_OF_MANAGEMENT_MAX_LENGTH,
  DOCTOR_NOTES_MIN_LENGTH,
  DOCTOR_NOTES_MAX_LENGTH,
  TESTS_MIN_LENGTH,
  TESTS_MAX_LENGTH,
  SCANS_MIN_LENGTH,
  SCANS_MAX_LENGTH,
  PRESCRIPTIONS_MIN_LENGTH,
  PRESCRIPTIONS_MAX_LENGTH,
  NEXT_VISIT_DATE_MIN_LENGTH,
  NEXT_VISIT_DATE_MAX_LENGTH,
  AMOUNT_TO_COLLECT_MIN_LENGTH,
  AMOUNT_TO_COLLECT_MAX_LENGTH,
  WEIGHT_MAX_VALUE,
  WEIGHT_MIN_VALUE,
  PHYSICAL_EXAM_MIN_LENGTH,
  PHYSICAL_EXAM_MAX_LENGTH,
  INSTRUCTIONS_MIN_LENGTH,
  INSTRUCTIONS_MAX_LENGTH
} from "../common/const/addanc-const";

// 📄 src/common/utils/validation-utils.ts
const validateNumberOnly = (value: string, label: string) => {
  if (value && !/^\d+$/.test(value)) {
    return `${label} must contain only numbers`;
  }
};

const validateDecimalNumber = (value: string, label: string) => {
  // Allow: 30, 30.2, 30.25 — but not letters or symbols
  if (value && !/^\d+(\.\d+)?$/.test(value)) {
    return `${label} must be a valid number (you can use decimals)`;
  }
};


export function formatTemplate(
  template: string,
  replacements: { [k: string]: string | number }
) {
  return Object.keys(replacements).reduce((s, key) => {
    const re = new RegExp(`\\{${key}\\}`, "g");
    return s.replace(re, String(replacements[key]));
  }, template);
}

// -------------------- GENERIC TEXT VALIDATOR --------------------
export function validateTextField({
  value,
  label,
  required = true,
  minLength,
  maxLength,
  requiredError = "{label} is required",
  minLengthError = "{label} must be at least {minLength} characters",
  maxLengthError = "{label} must be at most {maxLength} characters"
}: {
  value: string;
  label: string;
  required?: boolean;
  minLength: number;
  maxLength: number;
  requiredError?: string;
  minLengthError?: string;
  maxLengthError?: string;
}): string | null {
  const trimmed = value?.trim() ?? "";

  if (required && trimmed.length === 0)
    return formatTemplate(requiredError, { label });
  if (!required && trimmed.length === 0) return null;

  if (trimmed.length < minLength)
    return formatTemplate(minLengthError, { label, minLength });
  if (trimmed.length > maxLength)
    return formatTemplate(maxLengthError, { label, maxLength });

  return null;
}

// -------------------- SPECIFIC FIELD VALIDATORS --------------------

// Visit Details
export const validateVisitType = (value: string) =>
  validateTextField({
    value,
    label: "Visit Type",
    minLength: VISIT_TYPE_MIN_LENGTH,
    maxLength: VISIT_TYPE_MAX_LENGTH
  });

export const validateSeenBy = (value: string) =>
  validateTextField({
    value,
    label: "Seen By",
    minLength: SEEN_BY_MIN_LENGTH,
    maxLength: SEEN_BY_MAX_LENGTH
  });

// Vitals

export const validateWeight = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const num = Number(trimmed);
  if (isNaN(num)) return "Weight must be a valid number";
  if (num < WEIGHT_MIN_VALUE || num > WEIGHT_MAX_VALUE)
    return `Weight must be between ${WEIGHT_MIN_VALUE} and ${WEIGHT_MAX_VALUE} kg`;

  return null;
};

export const validateHeight = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const num = Number(trimmed);
  if (isNaN(num)) return "Height must be a valid number";
  if (num < HEIGHT_MIN_VALUE || num > HEIGHT_MAX_VALUE)
    return `Height must be between ${HEIGHT_MIN_VALUE} and ${HEIGHT_MAX_VALUE} cm`;

  return null;
};

export const validateBpSystolic = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const num = Number(trimmed);
  if (isNaN(num)) return "BP Systolic must be a valid number";
  if (num < BP_SYSTOLIC_MIN_VALUE || num > BP_SYSTOLIC_MAX_VALUE)
    return `BP Systolic must be between ${BP_SYSTOLIC_MIN_VALUE} and ${BP_SYSTOLIC_MAX_VALUE} mmHg`;

  return null;
};

export const validateBpDiastolic = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const num = Number(trimmed);
  if (isNaN(num)) return "BP Diastolic must be a valid number";
  if (num < BP_DIASTOLIC_MIN_VALUE || num > BP_DIASTOLIC_MAX_VALUE)
    return `BP Diastolic must be between ${BP_DIASTOLIC_MIN_VALUE} and ${BP_DIASTOLIC_MAX_VALUE} mmHg`;

  return null;
};

export const validatePulse = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const num = Number(trimmed);
  if (isNaN(num)) return "Pulse must be a valid number";
  if (num < PULSE_MIN_VALUE || num > PULSE_MAX_VALUE)
    return `Pulse must be between ${PULSE_MIN_VALUE} and ${PULSE_MAX_VALUE} bpm`;

  return null;
};

export const validateGestAgeWeeks = (value: string) => {
  const numberError = validateNumberOnly(value, "Gestational Age (Weeks)");
  if (numberError) return numberError;

  return validateTextField({
    value,
    label: "Gestational Age (Weeks)",
    minLength: GEST_AGE_WEEKS_MIN_LENGTH,
    maxLength: GEST_AGE_WEEKS_MAX_LENGTH
  });
};

export const validateGestAgeDays = (value: string) => {
  const numberError = validateNumberOnly(value, "Gestational Age (Days)");
  if (numberError) return numberError;

  return validateTextField({
    value,
    label: "Gestational Age (Days)",
    minLength: GEST_AGE_DAYS_MIN_LENGTH,
    maxLength: GEST_AGE_DAYS_MAX_LENGTH
  });
};

export const validateSfh = (value: string) => {
  const numberError = validateDecimalNumber(value, "SFH");
  if (numberError) return numberError;

  return validateTextField({
    value,
    label: "SFH",
    minLength: SFH_MIN_LENGTH,
    maxLength: SFH_MAX_LENGTH
  });
};


// Clinical Findings & Management
export const validatePallor = (value: string) =>
  validateTextField({
    value,
    label: "Pallor",
    required: false,
    minLength: PHYSICAL_EXAM_MIN_LENGTH,
    maxLength: PHYSICAL_EXAM_MAX_LENGTH
  });

export const validateGoiter = (value: string) =>
  validateTextField({
    value,
    label: "Thyroid / Goiter",
    required: false,
    minLength: PHYSICAL_EXAM_MIN_LENGTH,
    maxLength: PHYSICAL_EXAM_MAX_LENGTH
  });

export const validateCvs = (value: string) =>
  validateTextField({
    value,
    label: "CVS",
    required: false,
    minLength: PHYSICAL_EXAM_MIN_LENGTH,
    maxLength: PHYSICAL_EXAM_MAX_LENGTH
  });

export const validateBreasts = (value: string) =>
  validateTextField({
    value,
    label: "Breasts",
    required: false,
    minLength: PHYSICAL_EXAM_MIN_LENGTH,
    maxLength: PHYSICAL_EXAM_MAX_LENGTH
  });

export const validateRs = (value: string) =>
  validateTextField({
    value,
    label: "RS",
    required: false,
    minLength: PHYSICAL_EXAM_MIN_LENGTH,
    maxLength: PHYSICAL_EXAM_MAX_LENGTH
  });

export const validatePa = (value: string) =>
  validateTextField({
    value,
    label: "PA",
    required: false,
    minLength: PHYSICAL_EXAM_MIN_LENGTH,
    maxLength: PHYSICAL_EXAM_MAX_LENGTH
  });

export const validateVeVv = (value: string) =>
  validateTextField({
    value,
    label: "P/V & P/S",
    required: false,
    minLength: PHYSICAL_EXAM_MIN_LENGTH,
    maxLength: PHYSICAL_EXAM_MAX_LENGTH
  });

export const validateCervix = (value: string) =>
  validateTextField({
    value,
    label: "Cervix",
    required: false,
    minLength: PHYSICAL_EXAM_MIN_LENGTH,
    maxLength: PHYSICAL_EXAM_MAX_LENGTH
  });

export const validateUterus = (value: string) =>
  validateTextField({
    value,
    label: "Uterus",
    required: false,
    minLength: PHYSICAL_EXAM_MIN_LENGTH,
    maxLength: PHYSICAL_EXAM_MAX_LENGTH
  });

export const validateAdnexa = (value: string) =>
  validateTextField({
    value,
    label: "Adnexa",
    required: false,
    minLength: PHYSICAL_EXAM_MIN_LENGTH,
    maxLength: PHYSICAL_EXAM_MAX_LENGTH
  });

export const validatePresentation = (value: string) =>
  validateTextField({
    value,
    label: "Presentation / Position",
    minLength: PRESENTATION_MIN_LENGTH,
    maxLength: PRESENTATION_MAX_LENGTH
  });

export const validateFetalHeart = (value: string) =>
  validateTextField({
    value,
    label: "Fetal Heart",
    minLength: FETAL_HEART_MIN_LENGTH,
    maxLength: FETAL_HEART_MAX_LENGTH
  });

export const validateComplaints = (value: string) =>
  validateTextField({
    value,
    label: "Complaints",
    minLength: COMPLAINTS_MIN_LENGTH,
    maxLength: COMPLAINTS_MAX_LENGTH
  });

export const validateRisks = (value: string) =>
  validateTextField({
    value,
    label: "Risks",
    minLength: RISKS_MIN_LENGTH,
    maxLength: RISKS_MAX_LENGTH
  });

export const validatePlanOfManagement = (value: string) =>
  validateTextField({
    value,
    label: "Plan of Management",
    minLength: PLAN_OF_MANAGEMENT_MIN_LENGTH,
    maxLength: PLAN_OF_MANAGEMENT_MAX_LENGTH
  });

export const validateDoctorNotes = (value: string) =>
  validateTextField({
    value,
    label: "Doctor Notes",
    minLength: DOCTOR_NOTES_MIN_LENGTH,
    maxLength: DOCTOR_NOTES_MAX_LENGTH
  });

export const validateImpression = (value: string) =>
  validateTextField({
    value,
    label: "Impression",
    required: false,
    minLength: PHYSICAL_EXAM_MIN_LENGTH,
    maxLength: PHYSICAL_EXAM_MAX_LENGTH
  });

// Investigations & Prescriptions
export const validateTests = (value: string) =>
  validateTextField({
    value,
    label: "Tests",
    required: false,
    minLength: TESTS_MIN_LENGTH,
    maxLength: TESTS_MAX_LENGTH
  });

export const validateScans = (value: string) =>
  validateTextField({
    value,
    label: "Scans",
    required: false,
    minLength: SCANS_MIN_LENGTH,
    maxLength: SCANS_MAX_LENGTH
  });

export const validatePrescriptions = (value: string) =>
  validateTextField({
    value,
    label: "Advice / Prescriptions",
    required: false,
    minLength: PRESCRIPTIONS_MIN_LENGTH,
    maxLength: PRESCRIPTIONS_MAX_LENGTH
  });

// Follow-up & Billing
// export const validateNextVisitDate = ({
//   value,
//   label = "Next Visit Date",
//   required = false,
//   requiredError = "{label} is required",
//   invalidDateError = "{label} must be a valid date"
// }: {
//   value: string;
//   label?: string;
//   required?: boolean;
//   requiredError?: string;
//   invalidDateError?: string;
// }): string | null => {
//   const trimmed = value.trim();

//   if (required && trimmed.length === 0)
//     return formatTemplate(requiredError, { label });
//   if (!required && trimmed.length === 0) return null;

//   const date = new Date(trimmed);
//   if (isNaN(date.getTime())) return formatTemplate(invalidDateError, { label });

//   return null;
// };
export function validateNextVisitDate({
  value,
  label,
  required,
  requiredError,
  invalidDateError
}: {
  value: Date | null;
  label?: string;
  required?: boolean;
  requiredError?: string;
  invalidDateError?: string;
}): string | null {
  if (required && !value) {
    return requiredError || `${label || "Date"} is required`;
  }

  if (value && isNaN(value.getTime())) {
    return invalidDateError || `${label || "Date"} is invalid`;
  }

  return null;
}


export const validateAmountToCollect = (value: string) =>
  validateTextField({
    value,
    label: "Amount to Collect",
    minLength: AMOUNT_TO_COLLECT_MIN_LENGTH,
    maxLength: AMOUNT_TO_COLLECT_MAX_LENGTH
  });

export function validateVisitAfterDate(
  value: Date | null,
  visitDate: Date | null,
  label: string
): string | null {
  if (!value || !visitDate) return null;
  if (value <= visitDate) {
    return `${label} must be after the visit date`;
  }
  return null;
}

export const validateNumberOfDays = (value: string, label: string = "Number of Days/Weeks") => {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required`;

  const num = Number(trimmed);
  if (isNaN(num)) return `${label} must be a valid number`;
  if (num <= 0) return `${label} must be greater than zero`;
  if (num > 365) return `${label} is too large`;

  return null;
};

export const validateInstructions = (value: string) =>
  validateTextField({
    value,
    label: "Instructions",
    required: false,
    minLength: INSTRUCTIONS_MIN_LENGTH,
    maxLength: INSTRUCTIONS_MAX_LENGTH
  });