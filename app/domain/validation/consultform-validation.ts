// import { max, min } from "@/core/validation/string";
// import { composeRules, type Rule } from "@/core/validation/validator";
// import { RISKS_MIN_LENGTH, RISKS_MAX_LENGTH, PLAN_OF_MANAGEMENT_MIN_LENGTH, PLAN_OF_MANAGEMENT_MAX_LENGTH, PRESCRIPTIONS_MIN_LENGTH, PRESCRIPTIONS_MAX_LENGTH, DOCTOR_NOTES_MIN_LENGTH, DOCTOR_NOTES_MAX_LENGTH } from "../common/const/addanc-const";
// import { VISIT_NUMBER_MIN_LENGTH, VISIT_NUMBER_MAX_LENGTH, DOCTOR_NAME_MIN_LENGTH, DOCTOR_NAME_MAX_LENGTH, CHIEF_COMPLAINTS_MIN_LENGTH, CHIEF_COMPLAINTS_MAX_LENGTH, SYMPTOMS_MIN_LENGTH, SYMPTOMS_MAX_LENGTH, DIAGNOSIS_MIN_LENGTH, DIAGNOSIS_MAX_LENGTH, LAB_TESTS_MIN_LENGTH, LAB_TESTS_MAX_LENGTH, SCANS_IMAGING_MIN_LENGTH, SCANS_IMAGING_MAX_LENGTH } from "../common/const/consultform-const";


// /**
//  * Validator for Visit Number field
//  * Optional field
//  */
// export function buildVisitNumberValidator({
//     label = "Visit Number"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<string>[] = [];
    
//     rules.push(
//         min(VISIT_NUMBER_MIN_LENGTH, `${label} must be at least {{min}} characters`),
//         max(VISIT_NUMBER_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
//     );
    
//     return composeRules<string>(rules);
// }

// /**
//  * Validator for Visit Type field
//  * Optional field - no validation needed as it's a controlled select/dropdown
//  */
// export function buildVisitTypeValidator({
//     label = "Visit Type"
// }: {
//     label?: string;
// } = {}) {
//     return composeRules<string>([]);
// }

// /**
//  * Validator for Seen By (Doctor Name) field
//  * Optional field
//  */
// export function buildSeenByValidator({
//     label = "Seen By (Doctor)"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<string>[] = [];
    
//     rules.push(
//         min(DOCTOR_NAME_MIN_LENGTH, `${label} must be at least {{min}} characters`),
//         max(DOCTOR_NAME_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
//     );
    
//     return composeRules<string>(rules);
// }

// /**
//  * Validator for Chief Complaints field
//  * Optional field
//  */
// export function buildChiefComplaintsValidator({
//     label = "Chief Complaints"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<string>[] = [];
    
//     rules.push(
//         min(CHIEF_COMPLAINTS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
//         max(CHIEF_COMPLAINTS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
//     );
    
//     return composeRules<string>(rules);
// }

// /**
//  * Validator for Symptoms field
//  * Optional field
//  */
// export function buildSymptomsValidator({
//     label = "Symptoms"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<string>[] = [];
    
//     rules.push(
//         min(SYMPTOMS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
//         max(SYMPTOMS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
//     );
    
//     return composeRules<string>(rules);
// }

// /**
//  * Validator for Diagnosis field
//  * Optional field
//  */
// export function buildDiagnosisValidator({
//     label = "Diagnosis"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<string>[] = [];
    
//     rules.push(
//         min(DIAGNOSIS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
//         max(DIAGNOSIS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
//     );
    
//     return composeRules<string>(rules);
// }

// /**
//  * Validator for Risks field
//  * Optional field
//  */
// export function buildconsultRisksValidator({
//     label = "Risks"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<string>[] = [];
    
//     rules.push(
//         min(RISKS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
//         max(RISKS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
//     );
    
//     return composeRules<string>(rules);
// }

// /**
//  * Validator for Plan of Management field
//  * Optional field
//  */
// export function buildPlanOfManagementValidator({
//     label = "Plan of Management"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<string>[] = [];
    
//     rules.push(
//         min(PLAN_OF_MANAGEMENT_MIN_LENGTH, `${label} must be at least {{min}} characters`),
//         max(PLAN_OF_MANAGEMENT_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
//     );
    
//     return composeRules<string>(rules);
// }

// /**
//  * Validator for Prescriptions field
//  * Optional field
//  */
// export function buildPrescriptionsValidator({
//     label = "Prescriptions"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<string>[] = [];
    
//     rules.push(
//         min(PRESCRIPTIONS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
//         max(PRESCRIPTIONS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
//     );
    
//     return composeRules<string>(rules);
// }

// /**
//  * Validator for Doctor Notes field
//  * Optional field
//  */
// export function buildDoctorNotesValidator({
//     label = "Doctor Notes"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<string>[] = [];
    
//     rules.push(
//         min(DOCTOR_NOTES_MIN_LENGTH, `${label} must be at least {{min}} characters`),
//         max(DOCTOR_NOTES_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
//     );
    
//     return composeRules<string>(rules);
// }

// /**
//  * Validator for Lab Tests field
//  * Optional field
//  */
// export function buildLabTestsValidator({
//     label = "Lab Tests"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<string>[] = [];
    
//     rules.push(
//         min(LAB_TESTS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
//         max(LAB_TESTS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
//     );
    
//     return composeRules<string>(rules);
// }

// /**
//  * Validator for Scans/Imaging field
//  * Optional field
//  */
// export function buildScansImagingValidator({
//     label = "Scans/Imaging"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<string>[] = [];
    
//     rules.push(
//         min(SCANS_IMAGING_MIN_LENGTH, `${label} must be at least {{min}} characters`),
//         max(SCANS_IMAGING_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
//     );
    
//     return composeRules<string>(rules);
// }

// /**
//  * Validator for Follow-up Date field
//  * Optional date field - date validation is typically handled by the DateFormField component
//  */

// export function buildFollowUpDateValidator({
//     label = "Follow-up Date"
// }: {
//     label?: string;
// } = {}) {
//     const rules: Rule<Date | null>[] = [];
    
//     rules.push((value: Date | null) => {
//         // If no date selected, it's valid (optional field)
//         if (!value) return null;
        
//         // Get today's date at midnight (start of day)
//         const today = new Date();
//         today.setHours(0, 0, 0, 0);
        
//         // Get the selected date at midnight
//         const selectedDate = new Date(value);
//         selectedDate.setHours(0, 0, 0, 0);
        
//         // Check if selected date is today or in the past
//         if (selectedDate <= today) {
//             return `${label} must be a future date`;
//         }
        
//         return null;
//     });
    
//     return composeRules<Date | null>(rules);
// }
import { max, min } from "@/core/validation/string";
import { composeRules, type Rule } from "@/core/validation/validator";
import {
    VISIT_NUMBER_MIN_LENGTH,
    VISIT_NUMBER_MAX_LENGTH,
    DOCTOR_NAME_MIN_LENGTH,
    DOCTOR_NAME_MAX_LENGTH,
    CHIEF_COMPLAINTS_MIN_LENGTH,
    CHIEF_COMPLAINTS_MAX_LENGTH,
    SYMPTOMS_MIN_LENGTH,
    SYMPTOMS_MAX_LENGTH,
    DIAGNOSIS_MIN_LENGTH,
    DIAGNOSIS_MAX_LENGTH,
    RISKS_MIN_LENGTH,
    RISKS_MAX_LENGTH,
    PLAN_OF_MANAGEMENT_MIN_LENGTH,
    PLAN_OF_MANAGEMENT_MAX_LENGTH,
    PRESCRIPTIONS_MIN_LENGTH,
    PRESCRIPTIONS_MAX_LENGTH,
    DOCTOR_NOTES_MIN_LENGTH,
    DOCTOR_NOTES_MAX_LENGTH,
    LAB_TESTS_MIN_LENGTH,
    LAB_TESTS_MAX_LENGTH,
    SCANS_IMAGING_MIN_LENGTH,
    SCANS_IMAGING_MAX_LENGTH
} from "../common/const/consultform-const";


/**
 * Validator for Visit Number field
 * Optional field
 */
export function buildVisitNumberValidator({
    label = "Visit Number"
}: {
    label?: string;
} = {}) {
    const rules: Rule<string>[] = [];
    
    rules.push(
        // min(VISIT_NUMBER_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        // max(VISIT_NUMBER_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    
    return composeRules<string>(rules);
}

/**
 * Validator for Visit Type field
 * Optional field - no validation needed as it's a controlled select/dropdown
 */
export function buildVisitTypeValidator({
    label = "Visit Type"
}: {
    label?: string;
} = {}) {
    return composeRules<string>([]);
}

/**
 * Validator for Seen By (Doctor Name) field
 * Optional field
 */
export function buildSeenByValidator({
    label = "Seen By (Doctor)"
}: {
    label?: string;
} = {}) {
    const rules: Rule<string>[] = [];
    
    rules.push(
        min(DOCTOR_NAME_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(DOCTOR_NAME_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    
    return composeRules<string>(rules);
}

/**
 * Validator for Chief Complaints field
 * Optional field
 */
export function buildChiefComplaintsValidator({
    label = "Chief Complaints"
}: {
    label?: string;
} = {}) {
    const rules: Rule<string>[] = [];
    
    rules.push(
        min(CHIEF_COMPLAINTS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(CHIEF_COMPLAINTS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    
    return composeRules<string>(rules);
}

/**
 * Validator for Symptoms field
 * Optional field
 */
export function buildSymptomsValidator({
    label = "Symptoms"
}: {
    label?: string;
} = {}) {
    const rules: Rule<string>[] = [];
    
    rules.push(
        min(SYMPTOMS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(SYMPTOMS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    
    return composeRules<string>(rules);
}

/**
 * Validator for Diagnosis field
 * Optional field
 */
export function buildDiagnosisValidator({
    label = "Diagnosis"
}: {
    label?: string;
} = {}) {
    const rules: Rule<string>[] = [];
    
    rules.push(
        min(DIAGNOSIS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(DIAGNOSIS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    
    return composeRules<string>(rules);
}

/**
 * Validator for Risks field
 * Optional field
 */
export function buildRisksconsultValidator({
    label = "Risks"
}: {
    label?: string;
} = {}) {
    const rules: Rule<string>[] = [];
    
    rules.push(
        min(RISKS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(RISKS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    
    return composeRules<string>(rules);
}

/**
 * Validator for Plan of Management field
 * Optional field
 */
export function buildPlanOfManagementValidator({
    label = "Plan of Management"
}: {
    label?: string;
} = {}) {
    const rules: Rule<string>[] = [];
    
    rules.push(
        min(PLAN_OF_MANAGEMENT_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(PLAN_OF_MANAGEMENT_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    
    return composeRules<string>(rules);
}

/**
 * Validator for Prescriptions field
 * Optional field
 */
export function buildPrescriptionsValidator({
    label = "Prescriptions"
}: {
    label?: string;
} = {}) {
    const rules: Rule<string>[] = [];
    
    rules.push(
        min(PRESCRIPTIONS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(PRESCRIPTIONS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    
    return composeRules<string>(rules);
}

/**
 * Validator for Doctor Notes field
 * Optional field
 */
export function buildDoctorNotesValidator({
    label = "Doctor Notes"
}: {
    label?: string;
} = {}) {
    const rules: Rule<string>[] = [];
    
    rules.push(
        min(DOCTOR_NOTES_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(DOCTOR_NOTES_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    
    return composeRules<string>(rules);
}

/**
 * Validator for Lab Tests field
 * Optional field
 */
export function buildLabTestsValidator({
    label = "Lab Tests"
}: {
    label?: string;
} = {}) {
    const rules: Rule<string>[] = [];
    
    rules.push(
        min(LAB_TESTS_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(LAB_TESTS_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    
    return composeRules<string>(rules);
}

/**
 * Validator for Scans/Imaging field
 * Optional field
 */
export function buildScansImagingValidator({
    label = "Scans/Imaging"
}: {
    label?: string;
} = {}) {
    const rules: Rule<string>[] = [];
    
    rules.push(
        min(SCANS_IMAGING_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(SCANS_IMAGING_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    
    return composeRules<string>(rules);
}

/**
 * Validator for Follow-up Date field
 * Optional date field - must be a future date (not today or past)
 */
export function buildFollowUpDateValidator({
    label = "Follow-up Date"
}: {
    label?: string;
} = {}) {
    const rules: Rule<Date | null>[] = [];
    
    rules.push((value: Date | null) => {
        // If no date selected, it's valid (optional field)
        if (!value) return null;
        
        // Get today's date at midnight (start of day)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        // Get the selected date at midnight
        const selectedDate = new Date(value);
        selectedDate.setHours(0, 0, 0, 0);
        
        // Check if selected date is today or in the past
        if (selectedDate <= today) {
            return `${label} must be a future date`;
        }
        
        return null;
    });
    
    return composeRules<Date | null>(rules);
}
export function buildVisibleToPatientValidator(getDoctorNotes: () => string) {
    return composeRules<boolean>([
        (value: boolean | null | undefined) => {
            // If checkbox is checked but doctor notes is empty, show error
            if (value && !getDoctorNotes().trim()) {
                return "Doctor Notes must be filled before making it visible to patient";
            }
            return null;
        }
    ]);
}