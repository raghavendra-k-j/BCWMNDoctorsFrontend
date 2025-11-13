import { action, computed, makeObservable, observable } from "mobx";
import type { FieldState } from "./field-state";

export type GroupValidationRule = {
    validate: (fields: FieldState<any>[]) => string | undefined;
    errorMessage?: string;
};

export class FieldGroupValidator {
    private fields: FieldState<any>[] = [];
    groupError?: string;
    private rules: GroupValidationRule[] = [];

    constructor() {
        makeObservable(this, {
            groupError: observable,
            hasError: computed,
            validate: action,
            clearError: action,
        });
    }

    /**
     * Add multiple fields to the validator
     */
    addFields(...fields: FieldState<any>[]): this {
        this.fields.push(...fields);
        return this;
    }

    /**
     * Add a single field to the validator
     */
    addField(field: FieldState<any>): this {
        return this.addFields(field);
    }

    /**
     * Add validation rule
     */
    addRule(rule: GroupValidationRule): this {
        this.rules.push(rule);
        return this;
    }

    /**
     * Validate all rules against the fields
     * Call this explicitly when you want to validate (e.g., on form submit)
     */
    validate(): boolean {
        this.groupError = undefined;

        // First validate individual fields
        const individualFieldsValid = this.fields.every(field => field.validate());

        // Then validate group rules
        for (const rule of this.rules) {
            const error = rule.validate(this.fields);
            if (error) {
                this.groupError = error;
                return false;
            }
        }

        return individualFieldsValid && !this.groupError;
    }

    /**
     * Clear group error
     */
    clearError(): void {
        this.groupError = undefined;
    }

    /**
     * Check if field has a meaningful value
     */
    private hasFieldValue(field: FieldState<any>): boolean {
        const val = field.value;
        if (val === null || val === undefined) return false;
        if (typeof val === "string") return val.trim() !== "";
        if (Array.isArray(val)) return val.length > 0;
        return true;
    }

    get hasError(): boolean {
        return this.groupError !== undefined;
    }

    get errorMessage(): string | undefined {
        return this.groupError;
    }

    get fieldCount(): number {
        return this.fields.length;
    }

    get filledFieldCount(): number {
        return this.fields.filter(field => this.hasFieldValue(field)).length;
    }
}

// ============================================
// Common Validation Rules
// ============================================

/**
 * All fields must be filled or all must be empty
 */
export const allOrNoneRule = (errorMessage: string): GroupValidationRule => ({
    validate: (fields) => {
        const filledCount = fields.filter(field => {
            const val = field.value;
            if (val === null || val === undefined) return false;
            if (typeof val === "string") return val.trim() !== "";
            if (Array.isArray(val)) return val.length > 0;
            return true;
        }).length;

        if (filledCount > 0 && filledCount < fields.length) {
            return errorMessage;
        }

        return undefined;
    },
});

/**
 * At least N fields must be filled
 */
export const atLeastNRule = (n: number, errorMessage: string): GroupValidationRule => ({
    validate: (fields) => {
        const filledCount = fields.filter(field => {
            const val = field.value;
            if (val === null || val === undefined) return false;
            if (typeof val === "string") return val.trim() !== "";
            if (Array.isArray(val)) return val.length > 0;
            return true;
        }).length;

        if (filledCount < n) {
            return errorMessage;
        }

        return undefined;
    },
});

/**
 * At most N fields can be filled
 */
export const atMostNRule = (n: number, errorMessage: string): GroupValidationRule => ({
    validate: (fields) => {
        const filledCount = fields.filter(field => {
            const val = field.value;
            if (val === null || val === undefined) return false;
            if (typeof val === "string") return val.trim() !== "";
            if (Array.isArray(val)) return val.length > 0;
            return true;
        }).length;

        if (filledCount > n) {
            return errorMessage;
        }

        return undefined;
    },
});

/**
 * Exactly N fields must be filled
 */
export const exactlyNRule = (n: number, errorMessage: string): GroupValidationRule => ({
    validate: (fields) => {
        const filledCount = fields.filter(field => {
            const val = field.value;
            if (val === null || val === undefined) return false;
            if (typeof val === "string") return val.trim() !== "";
            if (Array.isArray(val)) return val.length > 0;
            return true;
        }).length;

        if (filledCount !== n) {
            return errorMessage;
        }

        return undefined;
    },
});

/**
 * Custom rule with access to all fields
 */
export const customRule = (
    validationFn: (fields: FieldState<any>[]) => string | undefined
): GroupValidationRule => ({
    validate: validationFn,
});
