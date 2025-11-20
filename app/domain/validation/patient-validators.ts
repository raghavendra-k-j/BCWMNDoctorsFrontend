import { required } from "@/core/validation/common";
import { after, past, validDate } from "@/core/validation/date";
import { max, min } from "@/core/validation/string";
import { composeRules, type Rule } from "@/core/validation/validator";
import {
    EMERGENCY_CONTACT_RELATION_MAX_LENGTH,
    EMERGENCY_CONTACT_RELATION_MIN_LENGTH,
    PATIENT_HOSPITAL_NO_MAX_LENGTH,
    PATIENT_HOSPITAL_NO_MIN_LENGTH,
    PATIENT_OCCUPATION_MAX_LENGTH,
    PATIENT_OCCUPATION_MIN_LENGTH
} from "../common/const/patient-const";

export function buildHospitalNoValidator() {
    return composeRules([
        min(PATIENT_HOSPITAL_NO_MIN_LENGTH, "Minimum {{min}} characters required."),
        max(PATIENT_HOSPITAL_NO_MAX_LENGTH, "Maximum {{max}} characters allowed.")
    ]);
}


export function buildPatientDobValidator({
    required: isRequired = () => true,
    maxAgeYears = 120,
}: {
    required?: () => boolean;
    maxAgeYears?: number;
} = {}) {
    const rules: Rule<Date | null | undefined>[] = [];
    if (isRequired()) {
        rules.push(required("Date of birth is required"));
    }
    rules.push(validDate("Enter a valid date"));
    rules.push(past("Date of birth must be in the past"));
    const maxAgeDate = new Date();
    maxAgeDate.setFullYear(maxAgeDate.getFullYear() - maxAgeYears);
    rules.push(
        after(maxAgeDate, `Date of birth cannot be more than ${maxAgeYears} years ago`)
    );
    return composeRules<Date | null | undefined>(rules);
}

export function buildEmergencyContactRelationValidator() {
    return composeRules([
        min(EMERGENCY_CONTACT_RELATION_MIN_LENGTH, "Minimum {{min}} characters required."),
        max(EMERGENCY_CONTACT_RELATION_MAX_LENGTH, "Maximum {{max}} characters allowed.")
    ]);
}

export function buildOccupationValidator() {
    return composeRules([
        min(PATIENT_OCCUPATION_MIN_LENGTH, "Minimum {{min}} characters required."),
        max(PATIENT_OCCUPATION_MAX_LENGTH, "Maximum {{max}} characters allowed.")
    ]);
}