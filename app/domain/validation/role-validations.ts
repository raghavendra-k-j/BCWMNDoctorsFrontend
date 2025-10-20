import { ROLE_NAME_MAX_LENGTH, ROLE_NAME_MIN_LENGTH } from "../common/const/role-const";

function formatTemplate(template: string, replacements: { [k: string]: string | number }) {
    return Object.keys(replacements).reduce((s, key) => {
        const re = new RegExp(`\\{${key}\\}`, 'g');
        return s.replace(re, String(replacements[key]));
    }, template);
}

export function validateRoleName({
    value,
<<<<<<< HEAD
    label = "Role name",
=======
    label = "Role Name",
>>>>>>> feature/forgot-and-change-password
    required = true,
    minLength = ROLE_NAME_MIN_LENGTH,
    maxLength = ROLE_NAME_MAX_LENGTH,
    requiredError = '{label} is required',
    minLengthError = '{label} must be at least {minLength} characters',
    maxLengthError = '{label} must be at most {maxLength} characters'
}: {
    value: string;
    label?: string;
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    requiredError?: string;
    minLengthError?: string;
    maxLengthError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) {
        return formatTemplate(requiredError, { label });
    }

    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < minLength) return formatTemplate(minLengthError, { label, minLength });
    if (trimmed.length > maxLength) return formatTemplate(maxLengthError, { label, maxLength });

    return null;
}
