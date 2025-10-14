import type { InputValue } from "./input-value";

// Returns true if all fields are valid, false otherwise
export function validateInputValues(fields: InputValue<any>[]): boolean {
    fields.forEach(field => field.validate());
    return !fields.some(field => field.error !== undefined);
}

export function hasInputValueErrors(fields: InputValue<any>[]): boolean {
    return fields.some(field => field.error !== undefined);
}
