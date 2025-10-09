export function validate_name({
    label,
    minLength,
    maxLength,
    name,
}: {
    label: string;
    minLength: number;
    maxLength: number;
    name: string;
}): { valid: boolean; reason?: string } {
    if (name.length < minLength) {
        return {
            valid: false,
            reason: `${label} must be at least ${minLength} characters long`,
        };
    }

    if (name.length > maxLength) {
        return {
            valid: false,
            reason: `${label} must be at most ${maxLength} characters long`,
        };
    }

    const nameRegex = /^[a-zA-Z\s'-]+$/;
    if (!nameRegex.test(name)) {
        return {
            valid: false,
            reason: `${label} can only contain letters, spaces, hyphens, and apostrophes`,
        };
    }

    return { valid: true };
}



