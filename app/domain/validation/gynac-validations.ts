import {
  SEEN_BY_MIN_LENGTH,
  SEEN_BY_MAX_LENGTH,
  HEIGHT_MIN_VALUE,
  HEIGHT_MAX_VALUE,
  WEIGHT_MIN_VALUE,
  WEIGHT_MAX_VALUE,
  PULSE_MIN_VALUE,
  PULSE_MAX_VALUE,
  BP_SYSTOLIC_MIN_VALUE,
  BP_SYSTOLIC_MAX_VALUE,
  BP_DIASTOLIC_MIN_VALUE,
  BP_DIASTOLIC_MAX_VALUE,
  COMPLAINTS_MIN_LENGTH,
  COMPLAINTS_MAX_LENGTH,
  PHYSICAL_EXAM_MIN_LENGTH,
  PHYSICAL_EXAM_MAX_LENGTH,
  RISKS_MIN_LENGTH,
  RISKS_MAX_LENGTH,
  DOCTOR_NOTES_MIN_LENGTH,
  DOCTOR_NOTES_MAX_LENGTH,
  TESTS_MIN_LENGTH,
  TESTS_MAX_LENGTH,
  SCANS_MIN_LENGTH,
  SCANS_MAX_LENGTH,
  PRESCRIPTIONS_MIN_LENGTH,
  PRESCRIPTIONS_MAX_LENGTH,
  AMOUNT_TO_COLLECT_MIN_LENGTH,
  AMOUNT_TO_COLLECT_MAX_LENGTH,
  INSTRUCTIONS_MIN_LENGTH,
  INSTRUCTIONS_MAX_LENGTH,
  COMMENTS_MIN_LENGTH,
  COMMENTS_MAX_LENGTH,
  ADVICE_MIN_LENGTH,
  ADVICE_MAX_LENGTH
} from "../common/const/addanc-const";
import { CYCLE_LENGTH_MIN_LENGTH, CYCLE_LENGTH_MAX_LENGTH } from "../common/const/addanc-const";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
dayjs.extend(customParseFormat);

import { required } from "@/core/validation/common";
import { max, min } from "@/core/validation/string";
import { composeRules } from "@/core/validation/validator";
import { buildDateNotInFutureValidator, buildNumberRangeValidator } from "./common-validations";
import { validateVisitAfterDate } from "./anc-validations";

export function buildSeenByValidator({ label = "Seen By", isRequired = () => true }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string>([
    (value) => isRequired() && !value ? `${label} is required` : null,
    (value) => !value ? null : min(SEEN_BY_MIN_LENGTH, `${label} must be at least {{min}} characters`)(value),
    (value) => !value ? null : max(SEEN_BY_MAX_LENGTH, `${label} must be at most {{max}} characters`)(value)
  ]);
}

export function buildHeightValidator({ label = "Height" } = {}) {
  return composeRules<string>([
    (value) => {
      const trimmed = value?.trim();
      if (!trimmed) return null;
      const num = Number(trimmed);
      if (isNaN(num)) return `${label} must be a valid number`;
      if (num < HEIGHT_MIN_VALUE || num > HEIGHT_MAX_VALUE)
        return `${label} must be between ${HEIGHT_MIN_VALUE} and ${HEIGHT_MAX_VALUE} cm`;
      return null;
    }
  ]);
}

export function buildWeightValidator({ label = "Weight" } = {}) {
  return composeRules<string>([
    (value) => {
      const trimmed = value?.trim();
      if (!trimmed) return null;
      const num = Number(trimmed);
      if (isNaN(num)) return `${label} must be a valid number`;
      if (num < WEIGHT_MIN_VALUE || num > WEIGHT_MAX_VALUE)
        return `${label} must be between ${WEIGHT_MIN_VALUE} and ${WEIGHT_MAX_VALUE} kg`;
      return null;
    }
  ]);
}

export function buildPulseValidator({ label = "Pulse" } = {}) {
  return composeRules<string>([
    (value) => {
      const trimmed = value?.trim();
      if (!trimmed) return null;
      const num = Number(trimmed);
      if (isNaN(num)) return `${label} must be a valid number`;
      if (num < PULSE_MIN_VALUE || num > PULSE_MAX_VALUE)
        return `${label} must be between ${PULSE_MIN_VALUE} and ${PULSE_MAX_VALUE} bpm`;
      return null;
    }
  ]);
}

export function buildBpSystolicValidator({ label = "BP Systolic" } = {}) {
  return composeRules<string>([
    (value) => {
      const trimmed = value?.trim();
      if (!trimmed) return null;
      const num = Number(trimmed);
      if (isNaN(num)) return `${label} must be a valid number`;
      if (num < BP_SYSTOLIC_MIN_VALUE || num > BP_SYSTOLIC_MAX_VALUE)
        return `${label} must be between ${BP_SYSTOLIC_MIN_VALUE} and ${BP_SYSTOLIC_MAX_VALUE} mmHg`;
      return null;
    }
  ]);
}

export function buildBpDiastolicValidator({ label = "BP Diastolic" } = {}) {
  return composeRules<string>([
    (value) => {
      const trimmed = value?.trim();
      if (!trimmed) return null;
      const num = Number(trimmed);
      if (isNaN(num)) return `${label} must be a valid number`;
      if (num < BP_DIASTOLIC_MIN_VALUE || num > BP_DIASTOLIC_MAX_VALUE)
        return `${label} must be between ${BP_DIASTOLIC_MIN_VALUE} and ${BP_DIASTOLIC_MAX_VALUE} mmHg`;
      return null;
    }
  ]);
}

export function buildComplaintsValidator({ label = "Complaints" } = {}) {
  return composeRules<string>([
    min(COMPLAINTS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
    max(COMPLAINTS_MAX_LENGTH, `${label} must be at most {{max}} characters`)
  ]);
}

export function buildPhysicalExamFieldValidator(label: string, { required: isRequired = false } = {}) {
  const rules = [];
  if (isRequired) {
    rules.push(required(`${label} is required`));
  }
  rules.push(
    min(PHYSICAL_EXAM_MIN_LENGTH, `${label} must be at least {{min}} characters`),
    max(PHYSICAL_EXAM_MAX_LENGTH, `${label} must be at most {{max}} characters`)
  );
  return composeRules<string>(rules);
}

export function buildRisksValidator({ label = "Risks" } = {}) {
  return composeRules<string>([
    min(RISKS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
    max(RISKS_MAX_LENGTH, `${label} must be at most {{max}} characters`)
  ]);
}

export function buildDoctorNotesValidator({ label = "Doctor Notes" } = {}) {
  return composeRules<string>([
    min(DOCTOR_NOTES_MIN_LENGTH, `${label} must be at least {{min}} characters`),
    max(DOCTOR_NOTES_MAX_LENGTH, `${label} must be at most {{max}} characters`)
  ]);
}

export function buildTestsValidator({ label = "Tests" } = {}) {
  return composeRules<string>([
    min(TESTS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
    max(TESTS_MAX_LENGTH, `${label} must be at most {{max}} characters`)
  ]);
}

export function buildScansValidator({ label = "Scans" } = {}) {
  return composeRules<string>([
    min(SCANS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
    max(SCANS_MAX_LENGTH, `${label} must be at most {{max}} characters`)
  ]);
}

export function buildPrescriptionsValidator({ label = "Prescriptions" } = {}) {
  return composeRules<string>([
    min(PRESCRIPTIONS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
    max(PRESCRIPTIONS_MAX_LENGTH, `${label} must be at most {{max}} characters`)
  ]);
}

export function buildInstructionsValidator({ label = "Instructions" } = {}) {
  return composeRules<string>([
    min(INSTRUCTIONS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
    max(INSTRUCTIONS_MAX_LENGTH, `${label} must be at most {{max}} characters`)
  ]);
}

export function buildAmountToCollectValidator({ label = "Amount to Collect" } = {}) {
  return composeRules<string>([
    min(AMOUNT_TO_COLLECT_MIN_LENGTH, `${label} must be at least {{min}} characters`),
    max(AMOUNT_TO_COLLECT_MAX_LENGTH, `${label} must be at most {{max}} characters`)
  ]);
}

export function buildVevvValidator({ label = "P/V & P/S" } = {}) {
  return buildPhysicalExamFieldValidator(label);
}

export function buildCervixValidator({ label = "Cervix" } = {}) {
  return buildPhysicalExamFieldValidator(label);
}

export function buildUterusValidator({ label = "Uterus" } = {}) {
  return buildPhysicalExamFieldValidator(label);
}

export function buildAdnexaValidator({ label = "Adnexa" } = {}) {
  return buildPhysicalExamFieldValidator(label);
}

export function buildImpressionValidator({ label = "Impression" } = {}) {
  return buildPhysicalExamFieldValidator(label);
}


export function buildLmpValidator(
  { label = "LMP", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}
) {
  return composeRules<string>([
    (value) => isRequired() && !value ? `${label} is required` : null,

    (value) => {
      if (!value) return null;

      // Parse DD/MM/YYYY format
      const djsDate = dayjs(value, "DD/MM/YYYY", true);

      if (!djsDate.isValid()) {
        return `${label} must be in DD/MM/YYYY format`;
      }

      // Future date validation
      const futureError = buildDateNotInFutureValidator({ label })(djsDate.toDate());
      if (futureError) return futureError;

      // 10 months validation
      const tenMonthsAgo = dayjs().subtract(10, "month");
      if (djsDate.isBefore(tenMonthsAgo)) {
        return `${label} cannot be more than 10 months prior to today`;
      }

      return null;
    }
  ]);
}

export function buildMenopauseYearValidator({ label = "Menopause Attained Year", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string>([
    (value) => isRequired() && !value ? `${label} is required` : null,
  ]);
}

export function buildParaValidator({ label = "Para", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string>([
    (value) => isRequired() && !value ? `${label} is required` : null,
    buildNumberRangeValidator({ label, min: 0, max: 25, required: () => false })
  ]);
}

export function buildContraceptionValidator({ label = "Contraception", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string | null>([
    (value) => isRequired() && !value ? `${label} is required` : null,
  ]);
}

export function buildMenstrualPatternValidator({ label = "Menstrual Pattern", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string | null>([
    (value) => isRequired() && !value ? `${label} is required` : null,
  ]);
}

export function getMenarcheAgeWarning(value: string | undefined): string | null {
  if (!value) return null;
  const num = Number(value);
  if (!isNaN(num) && (num < 7 || num > 17)) {
    return "Please recheck menarche age(usually 7-17)";
  }
  return null;
}

export function buildMenarcheAgeValidator({ label = "Menarche Age", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string>([
    (value) => isRequired() && !value ? `${label} is required` : null,
    buildNumberRangeValidator({ label, min: 0, max: 100, required: () => false })
  ]);
}

export function buildFlowValidator({ label = "Flow", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string | null>([
    (value) => isRequired() && !value ? `${label} is required` : null,
  ]);
}

export function buildCycleLengthValidator({ label = "Cycle Length", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string>([
    (value) => isRequired() && !value ? `${label} is required` : null,
    (value) => !value ? null : min(CYCLE_LENGTH_MIN_LENGTH, `${label} must be at least {{min}} characters`)(value),
    (value) => !value ? null : max(CYCLE_LENGTH_MAX_LENGTH, `${label} must be at most {{max}} characters`)(value),
  ]);
}

export function buildBleedingDurationValidator({ label = "Bleeding Duration", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string>([
    (value) => isRequired() && !value ? `${label} is required` : null,
    // buildNumberRangeValidator({ label, min: 1, max: 15, required: () => false })
  ]);
}

export function buildPainWithPeriodsValidator({ label = "Pain selection", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string | null>([
    (value) => isRequired() && !value ? `${label} is required` : null,
  ]);
}

export function buildCervicalScreeningTypeValidator({ label = "Screening type", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string | null>([
    (value) => isRequired() && !value ? `${label} is required` : null,
  ]);
}

export function buildCervicalScreeningLastDateValidator({ label = "Last Test Year", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string>([
    (value) => isRequired() && !value ? `${label} is required` : null,
    (value) => {
      if (!value) return null;
      const year = parseInt(value);
      if (isNaN(year) || value.length !== 4) return "Invalid year";
      if (year > dayjs().year()) return "Year cannot be in the future";
      return null;
    }
  ]);
}

export function buildCervicalScreeningResultValidator({ label = "Screening result", isRequired = () => false }: { label?: string; isRequired?: () => boolean } = {}) {
  return composeRules<string | null>([
    (value) => isRequired() && !value ? `${label} is required` : null,
  ]);
}

export function buildFollowUpDateValidator({ label = "Follow Up Date", getVisitDate = () => null, isRequired = () => false }: { label?: string; getVisitDate?: () => Date | null; isRequired?: () => boolean } = {}) {
  return composeRules<Date | null>([
    (value) => isRequired() && value === null ? `${label} is required` : null,
    (value) => {
      const visitDate = getVisitDate();
      if (!value || !visitDate) return null;
      return validateVisitAfterDate(value, visitDate, label);
    }
  ]);
}

export function buildCommentsValidator({ label = "Comments" } = {}) {
  return composeRules<string>([
    (value) => {
      const trimmed = value?.trim();
      if (!trimmed) return null;
      return min(COMMENTS_MIN_LENGTH, `${label} must be at least {{min}} characters`)(trimmed);
    },
    (value) => {
      const trimmed = value?.trim();
      if (!trimmed) return null;
      return max(COMMENTS_MAX_LENGTH, `${label} must be at most {{max}} characters`)(trimmed);
    }
  ]);
}

export function buildNumberOfDaysValidator({
  getType = () => "days",
  isRequired = () => false
}: {
  getType?: () => string;
  isRequired?: () => boolean
} = {}) {
  return composeRules<string>([
    (value) => {
      if (!isRequired()) return null;
      const trimmed = value?.trim();

      const type = getType();
      const label = type === "weeks" ? "Weeks" : "Days";

      if (!trimmed) return `${label} is required`;

      const num = Number(trimmed);
      if (isNaN(num)) return `${label} must be a valid number`;
      if (num <= 0) return `Invalid ${label}`;

      if (type === "weeks") {
        if (num > 52) return `Weeks cannot exceed 52`;
      } else {
        if (num > 366) return `Days cannot exceed 366`;
      }

      return null;
    }
  ]);
}

export function buildAdviceValidator({ label = "Advice" } = {}) {
  return composeRules<string>([
    (value) => {
      const trimmed = value?.trim();
      if (!trimmed) return null;
      return min(ADVICE_MIN_LENGTH, `${label} must be at least {{min}} characters`)(trimmed);
    }
  ]);
}
