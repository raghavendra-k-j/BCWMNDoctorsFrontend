import { max, min } from "@/core/validation/string";
import { composeRules, type Rule } from "@/core/validation/validator";
import { required } from "@/core/validation/common";
import { CANCEL_REASON_MAX_LENGTH, CANCEL_REASON_MIN_LENGTH, CONSULTATION_REASON_MAX_LENGTH, CONSULTATION_REASON_MIN_LENGTH, CONSULTATION_SYMPTOMS_MAX_LENGTH, CONSULTATION_SYMPTOMS_MIN_LENGTH } from "../common/const/consulation-const";

export function buildConsultationReasonValidator() {
    return composeRules([
        required("Reason is required"),
        min(CONSULTATION_REASON_MIN_LENGTH, "Reason must be at least {{min}} characters"),
        max(CONSULTATION_REASON_MAX_LENGTH, "Reason must be less than {{max}} characters")
    ]);
}

export function buildConsultationSymptomsValidator({ required: isRequired = false }: { required?: boolean } = {}) {
    const rules: Rule<string>[] = [];
    if (isRequired) {
        rules.push(required("Symptoms are required"));
    }
    rules.push(min(CONSULTATION_SYMPTOMS_MIN_LENGTH, "Symptoms must be at least {{min}} characters if provided"));
    rules.push(max(CONSULTATION_SYMPTOMS_MAX_LENGTH, "Symptoms must be less than {{max}} characters"));
    return composeRules(rules);
}

export function buildCancelReasonValidator() {
    return composeRules([
        required("Reason is required"),
        min(CANCEL_REASON_MIN_LENGTH, "Reason must be at least {{min}} characters"),
        max(CANCEL_REASON_MAX_LENGTH, "Reason must be less than {{max}} characters")
    ]);
}

export function buildFeeAmountValidator() {
    return composeRules<string>([
        (value: string) => {
            const num = parseFloat(value);
            return isNaN(num) ? "Fee amount must be a valid number" : null;
        },
        (value: string) => {
            const num = parseFloat(value);
            return isNaN(num) || num <= 0 ? "Fee amount must be greater than 0" : null;
        }
    ]);
}


