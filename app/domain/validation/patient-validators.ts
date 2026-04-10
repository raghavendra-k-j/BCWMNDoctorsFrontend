import { required } from "@/core/validation/common";
import { after, before, past, validDate } from "@/core/validation/date";
import { max, min } from "@/core/validation/string";
import { composeRules, type Rule } from "@/core/validation/validator";
import {
    EMERGENCY_CONTACT_RELATION_MAX_LENGTH,
    EMERGENCY_CONTACT_RELATION_MIN_LENGTH,
    PATIENT_HOSPITAL_NO_MAX_LENGTH,
    PATIENT_HOSPITAL_NO_MIN_LENGTH,
    PATIENT_MAX_AGE,
    PATIENT_MIN_AGE,
    PATIENT_OCCUPATION_MAX_LENGTH,
    PATIENT_OCCUPATION_MIN_LENGTH
} from "../common/const/patient-const";

export function buildHospitalNoValidator({ label = "Hospital Number" }: { label?: string } = {}) {
    return composeRules([
        min(PATIENT_HOSPITAL_NO_MIN_LENGTH, `${label} must be at least {{min}} characters long.`),
        max(PATIENT_HOSPITAL_NO_MAX_LENGTH, `${label} cannot exceed {{max}} characters.`)
    ]);
}

export function buildPatientDobValidator({
    required: isRequired = () => false,
    maxAgeYears = PATIENT_MAX_AGE,
    minAgeYears = PATIENT_MIN_AGE,
    label = "Date of birth",
    isUpdate = false,
    createdAt,
}: {
    required?: () => boolean;
    maxAgeYears?: number;
    minAgeYears?: number;
    label?: string;
    isUpdate?: boolean;
    createdAt?: Date;
} = {}) {
    const rules: Rule<Date | null | undefined>[] = [];

    if (isRequired()) {
        rules.push(required(`${label} is Required`));
    }

    rules.push(validDate(`Enter a valid ${label}`));
    rules.push(past(`${label} must be before today's date`));

    const baseDate = isUpdate && createdAt ? createdAt : new Date();

    const maxAgeDate = new Date(baseDate);
    maxAgeDate.setFullYear(maxAgeDate.getFullYear() - maxAgeYears);
    rules.push(after(maxAgeDate, `${label} cannot be more than ${maxAgeYears} years ago`));

    if (minAgeYears > 0) {
        const minAgeDate = new Date(baseDate);
        minAgeDate.setFullYear(minAgeDate.getFullYear() - minAgeYears);
        rules.push(
            before(minAgeDate, `${label} cannot be less than ${minAgeYears} years ago`)
        );
    }

    return composeRules<Date | null | undefined>(rules);
}

export function buildEmergencyContactRelationValidator() {
    return composeRules([
        min(EMERGENCY_CONTACT_RELATION_MIN_LENGTH, "Minimum {{min}} characters required."),
        max(EMERGENCY_CONTACT_RELATION_MAX_LENGTH, "Maximum {{max}} characters allowed.")
    ]);
}


export function buildOccupationValidator({ label = "Occupation" }: { label?: string } = {}) {
    return composeRules([
        min(PATIENT_OCCUPATION_MIN_LENGTH, `${label} must be at least {{min}} characters long.`),
        max(PATIENT_OCCUPATION_MAX_LENGTH, `${label} cannot exceed {{max}} characters.`)
    ]);
}
export function buildAgeValidator({
    label = "Age",
    required: isRequired = () => true,
    minAge = 0,
    maxAge = 100
}: {
    label?: string;
    required?: () => boolean;
    minAge?: number;
    maxAge?: number;
} = {}) {
    const rules: Rule<string>[] = [];

    if (isRequired()) {
        rules.push(required(`${label} is Required`));
    }

    rules.push((value: string | null | undefined) => {
        const str = value?.trim() || '';
        if (str.length === 0 && !isRequired()) return null;
        if (str.length === 0 && isRequired()) return `${label} is Required`;

        // Check if it's a valid number
        const age = parseInt(str);
        if (isNaN(age)) {
            return `${label} must be a valid number`;
        }

        // Check range
        if (age < minAge) {
            return `${label}  cannot be less than ${minAge} years ago`;
        }
        if (age > maxAge) {
            return `${label} cannot be more than ${maxAge} years ago`;
        }

        return null;
    });

    return composeRules<string>(rules);
}