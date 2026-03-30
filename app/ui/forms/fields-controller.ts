import { action, computed, makeObservable, observable, reaction, toJS } from "mobx";
import { FieldState } from "./field-state";
import type { FieldValidator } from "./field-state.types";

type FormValidator = () => Record<string, string> | null;

type FieldOptions = {
    isActive?: () => boolean;
};

type FieldConfig<T> = {
    validator?: FieldValidator<T>;
    warningValidator?: FieldValidator<T>;
    options?: FieldOptions;
};

type ConditionalFieldConfig<T> = {
    initialValue: T;
    validator?: FieldValidator<T>;
    warningValidator?: FieldValidator<T>;
};

type ConditionalFieldBuilder<T> = {
    when: (condition: () => boolean) => FieldState<T>;
};


export class FieldsController {
    reset() {
        throw new Error("Method not implemented.");
    }

    private fields = new Map<string, FieldState<any>>();
    private formValidators: FormValidator[] = [];
    private activeFields = new Set<string>();
    private initialSnapshot = new Map<string, any>();

    _initialized = false;

    constructor() {
        makeObservable(this, {
            _initialized: observable,
            isInitialized: computed,
            isValid: computed,
            hasChanges: computed,
            validateForm: action,
            touchAll: action,
            resetForm: action,
            markAsInitialized: action,
        });
    }

    get isInitialized(): boolean {
        return this._initialized;
    }

    markAsInitialized() {
        this._initialized = true;
    }

    field<T>(name: string, initialValue: T, config: FieldConfig<T> = {}): FieldState<T> {
        const field = new FieldState(initialValue, {
            validator: config.validator,
            warningValidator: config.warningValidator
        });
        this.register(name, field, config.options);
        return field;
    }

    conditionalField<T>(name: string, config: ConditionalFieldConfig<T>): ConditionalFieldBuilder<T> {
        return {
            when: (condition: () => boolean) => {
                const field = new FieldState(config.initialValue, {
                    validator: config.validator,
                    warningValidator: config.warningValidator
                });
                this.register(name, field, { isActive: condition });

                reaction(
                    condition,
                    (isActive) => this.setFieldActive(name, isActive),
                    { fireImmediately: true }
                );

                return field;
            }
        };
    }

    register<T>(
        name: string,
        field: FieldState<T>,
        options?: FieldOptions
    ): FieldState<T> {
        this.fields.set(name, field);

        if (options?.isActive) {
            if (options.isActive()) {
                this.activeFields.add(name);
            }
        } else {
            this.activeFields.add(name);
        }

        return field;
    }

    unregister(name: string) {
        this.activeFields.delete(name);
        this.fields.delete(name);
    }

    private setFieldActive(name: string, isActive: boolean) {
        if (isActive) {
            this.activeFields.add(name);
        } else {
            this.activeFields.delete(name);
            const field = this.fields.get(name);
            if (field) {
                field.clearError();
            }
        }
    }

    addFormValidator(validator: FormValidator) {
        this.formValidators.push(validator);
    }

    validateForm(): boolean {
        let isValid = true;

        for (const [name, field] of this.fields) {
            if (this.activeFields.has(name)) {
                const fieldValid = field.validate();
                if (!fieldValid) {
                    isValid = false;
                }
            }
        }

        for (const validator of this.formValidators) {
            const errors = validator();
            if (errors) {
                isValid = false;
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

    touchAll() {
        for (const [name, field] of this.fields) {
            if (this.activeFields.has(name)) {
                field.touch();
            }
        }
    }

    resetForm() {
        for (const [name, field] of this.fields) {
            const initialValue = this.initialSnapshot.get(name);
            if (initialValue !== undefined) {
                field.reset(initialValue);
            }
        }
    }

    captureInitialState() {
        for (const [name, field] of this.fields) {
            this.initialSnapshot.set(name, toJS(field.value));
        }
    }

    getValues(): Record<string, any> {
        const values: Record<string, any> = {};
        for (const [name, field] of this.fields) {
            values[name] = field.value;
        }
        return values;
    }

    getActiveValues(): Record<string, any> {
        const values: Record<string, any> = {};
        for (const [name, field] of this.fields) {
            if (this.activeFields.has(name)) {
                values[name] = field.value;
            }
        }
        return values;
    }

    get isValid(): boolean {
        for (const [name, field] of this.fields) {
            if (this.activeFields.has(name) && field.hasError) {
                return false;
            }
        }
        return true;
    }
    //3-feb 2026 map the exact error message of the field
    getErrors(): Record<string, string> {
        const errors: Record<string, string> = {};
        for (const [name, field] of this.fields) {
            if (this.activeFields.has(name) && field.hasError && field.error) {
                errors[name] = field.error;
            }
        }
        return errors;
    }
    get hasChanges(): boolean {
        return Array.from(this.fields.entries()).some(([name, field]) => {
            const initial = this.initialSnapshot.get(name);
            return !this.areValuesEqual(field.value, initial);
        });
    }

    private areValuesEqual(a: any, b: any): boolean {
        if (a === b) return true;
        if (a == null || b == null) return false;

        if (typeof a === 'object' && typeof b === 'object') {
            if (a instanceof Date && b instanceof Date) {
                return a.getTime() === b.getTime();
            }
            if (a.value !== undefined && b.value !== undefined) {
                return a.value === b.value;
            }
            if (a.id !== undefined && b.id !== undefined) {
                return a.id === b.id;
            }
        }

        return false;
    }

    setFieldsActiveState(fields: string[], isActive: boolean) {
        fields.forEach(fieldName => {
            this.setFieldActive(fieldName, isActive);
        });
    }

}