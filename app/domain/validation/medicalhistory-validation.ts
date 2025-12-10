import { max, min } from "@/core/validation/string";
import { composeRules, type Rule } from "@/core/validation/validator";
import {
  PAST_HISTORY_MIN_LENGTH,
  PAST_HISTORY_MAX_LENGTH,
  PERSONAL_HISTORY_MIN_LENGTH,
  PERSONAL_HISTORY_MAX_LENGTH,
  FAMILY_HISTORY_MIN_LENGTH,
  FAMILY_HISTORY_MAX_LENGTH,
  PRESENT_MEDICATION_MIN_LENGTH,
  PRESENT_MEDICATION_MAX_LENGTH,
  ALLERGIES_MIN_LENGTH,
  ALLERGIES_MAX_LENGTH,
  SURGICAL_HISTORY_MIN_LENGTH,
  SURGICAL_HISTORY_MAX_LENGTH
} from "../common/const/medical-history";

/**
 * Validator for Past History field
 */
export function buildPastHistoryValidator({
  label = "Past History",
  required: isRequired = () => false
}: {
  label?: string;
  required?: () => boolean;
} = {}) {
  const rules: Rule<string>[] = [];

  if (isRequired()) {
    rules.push((value: string) => {
      if (!value || value.trim().length === 0) {
        return `${label} is required`;
      }
      return "";
    });
  }

  rules.push(
    min(
      PAST_HISTORY_MIN_LENGTH,
      `${label} must be at least {{min}} characters`
    ),
    max(
      PAST_HISTORY_MAX_LENGTH,
      `${label} is too long (max {{max}} characters)`
    )
  );

  return composeRules<string>(rules);
}

/**
 * Validator for Personal History field
 */
export function buildPersonalHistoryValidator({
  label = "Personal History",
  required: isRequired = () => false
}: {
  label?: string;
  required?: () => boolean;
} = {}) {
  const rules: Rule<string>[] = [];

  if (isRequired()) {
    rules.push((value: string) => {
      if (!value || value.trim().length === 0) {
        return `${label} is required`;
      }
      return "";
    });
  }

  rules.push(
    min(
      PERSONAL_HISTORY_MIN_LENGTH,
      `${label} must be at least {{min}} characters`
    ),
    max(
      PERSONAL_HISTORY_MAX_LENGTH,
      `${label} is too long (max {{max}} characters)`
    )
  );

  return composeRules<string>(rules);
}

/**
 * Validator for Family History field
 */
export function buildFamilyHistoryValidator({
  label = "Family History",
  required: isRequired = () => false
}: {
  label?: string;
  required?: () => boolean;
} = {}) {
  const rules: Rule<string>[] = [];

  if (isRequired()) {
    rules.push((value: string) => {
      if (!value || value.trim().length === 0) {
        return `${label} is required`;
      }
      return "";
    });
  }

  rules.push(
    min(
      FAMILY_HISTORY_MIN_LENGTH,
      `${label} must be at least {{min}} characters`
    ),
    max(
      FAMILY_HISTORY_MAX_LENGTH,
      `${label} is too long (max {{max}} characters)`
    )
  );

  return composeRules<string>(rules);
}

/**
 * Validator for Present Medication field
 */
export function buildPresentMedicationValidator({
  label = "Present Medication",
  required: isRequired = () => false
}: {
  label?: string;
  required?: () => boolean;
} = {}) {
  const rules: Rule<string>[] = [];

  if (isRequired()) {
    rules.push((value: string) => {
      if (!value || value.trim().length === 0) {
        return `${label} is required`;
      }
      return "";
    });
  }

  // Check if field contains only numbers
  rules.push((value: string) => {
    if (value && value.trim().length > 0) {
      const trimmedValue = value.trim();
      // Check if the value contains only digits (with optional decimal point)
      if (/^\d+(\.\d+)?$/.test(trimmedValue)) {
        return `${label} cannot contain only numbers`;
      }
    }
    return "";
  });

  rules.push(
    min(
      PRESENT_MEDICATION_MIN_LENGTH,
      `${label} must be at least {{min}} characters`
    ),
    max(
      PRESENT_MEDICATION_MAX_LENGTH,
      `${label} is too long (max {{max}} characters)`
    )
  );

  return composeRules<string>(rules);
}
/**
 * Validator for Allergies field
 */
export function buildAllergiesValidator({
  label = "Allergies",
  required: isRequired = () => false
}: {
  label?: string;
  required?: () => boolean;
} = {}) {
  const rules: Rule<string>[] = [];

  if (isRequired()) {
    rules.push((value: string) => {
      if (!value || value.trim().length === 0) {
        // return { isValid: false, errors: [`${label} is required`] };
        return `${label} is required`;
      }
      return "";
    });
  }

  rules.push(
    min(ALLERGIES_MIN_LENGTH, `${label} must be at least {{min}} characters`),
    max(ALLERGIES_MAX_LENGTH, `${label} is too long (max {{max}} characters)`)
  );

  return composeRules<string>(rules);
}

/**
 * Validator for Surgical History field
 */
export function buildSurgicalHistoryValidator({
  label = "Surgical History",
  required: isRequired = () => false
}: {
  label?: string;
  required?: () => boolean;
} = {}) {
  const rules: Rule<string>[] = [];

  if (isRequired()) {
    rules.push((value: string) => {
      if (!value || value.trim().length === 0) {
        return `${label} is required`;
      }
      return "";
    });
  }

  rules.push(
    min(
      SURGICAL_HISTORY_MIN_LENGTH,
      `${label} must be at least {{min}} characters`
    ),
    max(
      SURGICAL_HISTORY_MAX_LENGTH,
      `${label} is too long (max {{max}} characters)`
    )
  );

  return composeRules<string>(rules);
}

/**
 * Validates that a field has content before allowing risk checkbox to be checked
 */
export function validateRiskCheckbox(
  fieldValue: string,
  fieldLabel: string
): { isValid: boolean; error: string } {
  const trimmedValue = fieldValue?.trim() || "";

  if (trimmedValue.length === 0) {
    return {
      isValid: false,
      error: `Cannot mark as risk. Please enter ${fieldLabel} first.`
    };
  }

  return { isValid: true, error: "" };
}
