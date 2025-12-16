import { action, makeObservable, observable } from "mobx";
import type { FieldValidator, FieldStateOptions } from "./field-state.types";

export class FieldState<T> {
    value: T;
    error?: string;
    validator?: FieldValidator<T>;

    _touched = false;
    _disabled = false;

    constructor(initialValue: T, options?: FieldStateOptions<T>) {
        this.value = initialValue;
        this.validator = options?.validator;
        this._disabled = options?.disabled ?? false;

        makeObservable(this, {
            value: observable.ref,
            error: observable,
            _touched: observable,
            _disabled: observable,
            set: action,
            validate: action,
            clearError: action,
            reset: action,
            touch: action,
            setDisabled: action,
        });
    }

    set(newVal: T) {
        this.value = newVal;
        if (this.validator) {
            this.error = this.validator(newVal) || undefined;
        }
    }

    validate(): boolean {
        if (!this.validator) {
            this.error = undefined;
            return true;
        }
        this.error = this.validator(this.value) || undefined;
        return !this.error;
    }

    clearError() {
        this.error = undefined;
    }

    reset(value: T) {
        this.value = value;
        this.error = undefined;
        this._touched = false;
    }

    touch() {
        this._touched = true;
        // Validate on blur to show errors immediately after user leaves the field
        this.validate();
    }

    setValidator(validator: FieldValidator<T>) {
        this.validator = validator;
    }

    setDisabled(disabled: boolean) {
        this._disabled = disabled;
    }

    get hasError(): boolean {
        return this.error !== undefined;
    }

    get isDisabled(): boolean {
        return this._disabled;
    }

    get isTouched(): boolean {
        return this._touched;
    }

    get isValid(): boolean {
        return !this.hasError;
    }

    get errorMessage(): string | undefined {
        // return this._touched ? this.error : undefined;
        return this.error;
    }
}