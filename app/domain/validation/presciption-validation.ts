// validation.ts
import {
  MEDICINE_NAME_MIN_LENGTH,
  MEDICINE_NAME_MAX_LENGTH,
  DOSE_MAX_LENGTH,
  MED_INTAKE_TIMING_MAX_LENGTH,
  FREQUENCY_MAX_LENGTH,
  DURATION_MAX_LENGTH,
  ROUTE_MAX_LENGTH,
  INSTRUCTIONS_MIN_LENGTH,
  INSTRUCTIONS_MAX_LENGTH,
  MAX_DAYS_LIMIT,
  MAX_WEEKS_LIMIT,
  MAX_MONTHS_LIMIT,
  MAX_YEARS_LIMIT,
  MIN_DURATION
} from "../common/const/presciption-const";

export const buildMedicineNameValidator = () => {
  return (value: string) => {
    if (!value || !value.trim()) {
      return "Medicine name is required";
    }
    if (value.trim().length < MEDICINE_NAME_MIN_LENGTH) {
      return `Medicine name must be at least ${MEDICINE_NAME_MIN_LENGTH} characters`;
    }
    if (value.length > MEDICINE_NAME_MAX_LENGTH) {
      return `Medicine name must not exceed ${MEDICINE_NAME_MAX_LENGTH} characters`;
    }
    return null;
  };
};

export const buildDoseValidator = () => {
  return (value: string) => {
    if (!value || !value.trim()) {
      return null; // Not mandatory
    }
    if (value.length > DOSE_MAX_LENGTH) {
      return `Dose must not exceed ${DOSE_MAX_LENGTH} characters`;
    }
    return null;
  };
};

export const buildMedIntakeTimingValidator = () => {
  return (value: string) => {
    if (!value || !value.trim()) {
      return null; // Not mandatory
    }
    if (value.length > MED_INTAKE_TIMING_MAX_LENGTH) {
      return `Medicine time must not exceed ${MED_INTAKE_TIMING_MAX_LENGTH} characters`;
    }
    return null;
  };
};

export const buildFrequencyValidator = () => {
  return (value: string) => {
    if (!value || !value.trim()) {
      return null;
    }
    if (!/^[0-9-]*$/.test(value)) {
      return "Only digits and hyphens allowed";
    }
    if (value.length > FREQUENCY_MAX_LENGTH) {
      return `Frequency must not exceed ${FREQUENCY_MAX_LENGTH} characters`;
    }
    return null;
  };
};

export const buildDurationValidator = () => {
  return (value: string) => {
    if (!value || !value.trim()) {
      return null;
    }

    const trimmed = value.trim();
    if (trimmed.length > DURATION_MAX_LENGTH) {
      return `Duration must not exceed ${DURATION_MAX_LENGTH} characters`;
    }

    // Strict validation: must have positive number and a unit
    const durationRegex = /^([1-9][0-9]*)\s*(days?|days?\(s\)|weeks?|months?|years?|d|w|m|y)$/i;
    const match = trimmed.match(durationRegex);

    if (!match) {
      const numberOnlyRegex = /^(\d+)$/;
      if (numberOnlyRegex.test(trimmed)) {
        const num = parseInt(trimmed);
        if (num <= 0) return "Duration must be greater than 0";
        return "Please add a unit (days, weeks)";
      }
      return "Invalid format. Expected '5 days' or '1 week'";
    }

    const num = parseInt(match[1]);
    const unit = match[2].toLowerCase();

    // Business Perspective: Unit-specific bounds
    if ((unit.startsWith('d')) && num > 31) {
      return "Exceeds 31 days. Please use weeks or months";
    }

    if (unit.startsWith('w') && num > 4) {
      return "Max 4 weeks (use months)";
    }

    if (unit.startsWith('m') && num > 12) {
      return "Exceeds 12 months. Please use years";
    }

    return null;
  };
};

export const buildRouteValidator = () => {
  return (value: string) => {
    if (!value || !value.trim()) {
      return null;
    }
    if (value.length > ROUTE_MAX_LENGTH) {
      return `Route must not exceed ${ROUTE_MAX_LENGTH} characters`;
    }
    return null;
  };
};

export const buildInstructionsValidator = () => {
  return (value: string) => {
    if (!value || !value.trim()) {
      return null;
    }
    const trimmed = value.trim();
    if (trimmed.length < INSTRUCTIONS_MIN_LENGTH) {
      return `Instructions must be at least ${INSTRUCTIONS_MIN_LENGTH} characters`;
    }
    if (value.length > INSTRUCTIONS_MAX_LENGTH) {
      return `Instructions must not exceed ${INSTRUCTIONS_MAX_LENGTH} characters`;
    }
    return null;
  };
};

export const buildDurationWarningValidator = (unit?: string) => {
  return (value: string) => {
    if (!value || !value.trim()) {
      return null;
    }
    const num = parseInt(value);
    if (isNaN(num) || num <= MIN_DURATION) {
      return `Must be a greater than ${MIN_DURATION}`;
    }

    if (!unit) return null;

    const lowerUnit = unit.toLowerCase();

    if (lowerUnit.startsWith("day") && num > MAX_DAYS_LIMIT) {
      return `Prescribed duration exceeds ${MAX_DAYS_LIMIT} day/s. Please review.`;
    }

    if (lowerUnit.startsWith("week") && num > MAX_WEEKS_LIMIT) {
      return `Prescribed duration exceeds ${MAX_WEEKS_LIMIT} week/s. Please review.`;
    }

    if (lowerUnit.startsWith("month") && num > MAX_MONTHS_LIMIT) {
      return `Prescribed duration exceeds ${MAX_MONTHS_LIMIT} month/s. Please review.`;
    }

    if (lowerUnit.startsWith("year") && num > MAX_YEARS_LIMIT) {
      return `Prescribed duration exceeds ${MAX_YEARS_LIMIT} year/s. Please review.`;
    }


    return null;
  };
};
