import { EMAIL_MIN_LENGTH, EMAIL_MAX_LENGTH } from '../common/const/common-entity-const';

export function validateEmail({
    value,
    label = "Email",
    required = true,
    minLength = EMAIL_MIN_LENGTH,
    maxLength = EMAIL_MAX_LENGTH,
    requiredError = '{label} is required',
    invalidFormatError = '{label} must be a valid email address',
    minLengthError = '{label} must be at least {minLength} characters',
    maxLengthError = '{label} must be at most {maxLength} characters'
}: {
    value: string;
    label?: string;
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    requiredError?: string;
    invalidFormatError?: string;
    minLengthError?: string;
    maxLengthError?: string;
}): string | null {
    const trimmedValue = value.trim();

    if (required && trimmedValue.length === 0) {
        return requiredError.replace('{label}', label);
    }

    if (trimmedValue.length > 0) {
        if (trimmedValue.length < minLength) {
            return minLengthError.replace('{label}', label).replace('{minLength}', minLength.toString());
        }

        if (trimmedValue.length > maxLength) {
            return maxLengthError.replace('{label}', label).replace('{maxLength}', maxLength.toString());
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedValue)) {
            return invalidFormatError.replace('{label}', label);
        }
    }

    return null;
}
