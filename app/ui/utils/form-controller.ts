import { makeObservable, observable, action, computed } from "mobx";
import type { InputValue } from "./input-value";

type FieldValidator<T> = (value: T) => string | null;
type FormValidator = () => Record<string, string> | null;


/* 
FormController class to manage form state, validation, and field registration with mobx and input values.
*/

export class FormController {
    private fields = new Map<string, InputValue<any>>();
    private formValidators: FormValidator[] = [];

    // Track which fields should be validated (visible fields)
    private activeFields = new Set<string>();

    constructor() {
        makeObservable(this, {
            validateForm: action,
            resetForm: action,
            isValid: computed,
        });
    }

    // Register a field (similar to react-hook-form's register)
    register<T>(name: string, field: InputValue<T>, options?: {
        isActive?: () => boolean; // Conditional validation
    }) {
        this.fields.set(name, field);

        // If field has conditional visibility, track it
        if (options?.isActive) {
            if (options.isActive()) {
                this.activeFields.add(name);
            }
        } else {
            // Always active by default
            this.activeFields.add(name);
        }

        return field;
    }

    // Unregister a field when it's no longer visible
    unregister(name: string) {
        this.activeFields.delete(name);
    }

    // Mark field as active/inactive based on visibility
    setFieldActive(name: string, isActive: boolean) {
        if (isActive) {
            this.activeFields.add(name);
        } else {
            this.activeFields.delete(name);
            // Clear error when field becomes inactive
            const field = this.fields.get(name);
            if (field) {
                field.clearError();
            }
        }
    }

    // Add form-level validators (cross-field validation)
    addFormValidator(validator: FormValidator) {
        this.formValidators.push(validator);
    }

    // Validate only active (visible) fields
    validateForm(): boolean {
        let isValid = true;

        // Validate individual fields
        for (const [name, field] of this.fields) {
            if (this.activeFields.has(name)) {
                const fieldValid = field.validate();
                if (!fieldValid) {
                    isValid = false;
                }
            }
        }

        // Run form-level validators
        for (const validator of this.formValidators) {
            const errors = validator();
            if (errors) {
                isValid = false;
                // Set errors on respective fields
                for (const [fieldName, error] of Object.entries(errors)) {
                    const field = this.fields.get(fieldName);
                    if (field) {
                        field.error = error;
                    }
                }
            }
        }

        return isValid;
    }

    // Validate a specific field
    validateField(name: string): boolean {
        const field = this.fields.get(name);
        if (!field || !this.activeFields.has(name)) {
            return true;
        }
        return field.validate();
    }

    // Get field by name
    getField<T>(name: string): InputValue<T> | undefined {
        return this.fields.get(name);
    }

    // Check if form is valid
    get isValid(): boolean {
        for (const [name, field] of this.fields) {
            if (this.activeFields.has(name) && field.hasError) {
                return false;
            }
        }
        return true;
    }

    // Get all values
    getValues(): Record<string, any> {
        const values: Record<string, any> = {};
        for (const [name, field] of this.fields) {
            values[name] = field.value;
        }
        return values;
    }

    // Reset form
    resetForm() {
        for (const field of this.fields.values()) {
            field.clearError();
        }
    }

    // Watch a field (returns the current value)
    watch<T>(name: string): T | undefined {
        return this.fields.get(name)?.value;
    }
}