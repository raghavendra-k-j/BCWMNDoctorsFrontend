import { required } from "@/core/validation/common";
import { composeRules, formatMessage, type Rule } from "@/core/validation/validator";

export interface FeeAmountValidatorMessages {
    required?: string;
    invalid?: string;
    negative?: string;
    min?: string;
    max?: string;
}

export function buildFeeAmountValidator({
    required: isRequired = true,
    min: minAmount,
    max: maxAmount,
    messages = {}
}: {
    required?: (() => boolean) | boolean;
    min?: (() => number) | number;
    max?: (() => number) | number;
    messages?: FeeAmountValidatorMessages;
} = {}) {
    const rules: Rule<string>[] = [];

    const requiredValue = typeof isRequired === 'function' ? isRequired() : isRequired;
    if (requiredValue) {
        rules.push(required(messages.required || "Fee amount is required"));
    }

    rules.push((value: string) => {
        if (!value || value.trim() === '') return null;
        const num = parseFloat(value);
        if (isNaN(num)) {
            return formatMessage(
                messages.invalid || "Fee amount must be a valid number",
                { value }
            );
        }
        return null;
    });

    rules.push((value: string) => {
        if (!value || value.trim() === '') return null;
        const num = parseFloat(value);
        if (isNaN(num)) return null;
        if (num < 0) {
            return formatMessage(
                messages.negative || "Fee amount cannot be negative",
                { value }
            );
        }
        return null;
    });

    const minAmountValue = minAmount !== undefined
        ? (typeof minAmount === 'function' ? minAmount() : minAmount)
        : undefined;

    if (minAmountValue !== undefined) {
        rules.push((value: string) => {
            if (!value || value.trim() === '') return null;
            const num = parseFloat(value);
            if (isNaN(num)) return null;
            if (num < minAmountValue) {
                return formatMessage(
                    messages.min || "Fee amount must be at least {{min}}",
                    { value, min: minAmountValue }
                );
            }
            return null;
        });
    }

    const maxAmountValue = maxAmount !== undefined
        ? (typeof maxAmount === 'function' ? maxAmount() : maxAmount)
        : undefined;

    if (maxAmountValue !== undefined) {
        rules.push((value: string) => {
            if (!value || value.trim() === '') return null;
            const num = parseFloat(value);
            if (isNaN(num)) return null;
            if (num > maxAmountValue) {
                return formatMessage(
                    messages.max || "Fee amount must not exceed {{max}}",
                    { value, max: maxAmountValue }
                );
            }
            return null;
        });
    }

    return composeRules(rules);
}

