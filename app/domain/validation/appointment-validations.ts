import { required } from "@/core/validation/common";
import { max, min } from "@/core/validation/string";
import { composeRules, type Rule } from "@/core/validation/validator";
import { CHANGE_REASON_MAX_LENGTH, CHANGE_REASON_MIN_LENGTH, CONSULTATION_REASON_MAX_LENGTH, CONSULTATION_REASON_MIN_LENGTH, CONSULTATION_SYMPTOMS_MAX_LENGTH, CONSULTATION_SYMPTOMS_MIN_LENGTH } from "../common/const/consulation-const";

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

export function buildApptChangeReasonValidator() {
    return composeRules([
        required("Reason is required"),
        min(CHANGE_REASON_MIN_LENGTH, "Reason must be at least {{min}} characters"),
        max(CHANGE_REASON_MAX_LENGTH, "Reason must be less than {{max}} characters")
    ]);
}

export function buildFeeAmountValidator({ 
    required: isRequired = true, 
    min: minAmount, 
    max: maxAmount 
}: { 
    required?: boolean; 
    min?: number; 
    max?: number; 
} = {}) {
    const rules: Rule<string>[] = [];
    
    if (isRequired) {
        rules.push(required("Fee amount is required"));
    }
    
    rules.push((value: string) => {
        if (!value || value.trim() === '') return null;
        const num = parseFloat(value);
        return isNaN(num) ? "Fee amount must be a valid number" : null;
    });
    
    rules.push((value: string) => {
        if (!value || value.trim() === '') return null;
        const num = parseFloat(value);
        if (isNaN(num)) return null;
        return num < 0 ? "Fee amount cannot be negative" : null;
    });
    
    if (minAmount !== undefined) {
        rules.push((value: string) => {
            if (!value || value.trim() === '') return null;
            const num = parseFloat(value);
            if (isNaN(num)) return null;
            return num < minAmount ? `Fee amount must be at least ${minAmount}` : null;
        });
    }
    
    if (maxAmount !== undefined) {
        rules.push((value: string) => {
            if (!value || value.trim() === '') return null;
            const num = parseFloat(value);
            if (isNaN(num)) return null;
            return num > maxAmount ? `Fee amount must not exceed ${maxAmount}` : null;
        });
    }
    
    return composeRules(rules);
}


