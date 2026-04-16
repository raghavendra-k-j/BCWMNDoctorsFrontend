import { required } from "@/core/validation/common";
import { email, max, min, noConsecutiveChars, noConsecutiveSpaces, phone } from "@/core/validation/string";
import { composeRules, type Rule } from "@/core/validation/validator";
import type { TFunction } from "i18next";
import type { CountryCode } from "libphonenumber-js";
import {
    ADDRESS_LINE_MAX_LENGTH,
    ADDRESS_LINE_MIN_LENGTH,
    CITY_MAX_LENGTH,
    CITY_MIN_LENGTH,
    COUNTRY_MAX_LENGTH,
    COUNTRY_MIN_LENGTH,
    EMAIL_MAX_LENGTH,
    NAME_PART_MAX_LENGTH,
    NAME_PART_MIN_LENGTH,
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    PERSON_FULL_NAME_MAX_LENGTH,
    PERSON_FULL_NAME_MIN_LENGTH,
    PINCODE_MAX_LENGTH,
    PINCODE_MIN_LENGTH,
    STATE_MAX_LENGTH, STATE_MIN_LENGTH
} from "../common/const/common-entity-const";

export function buildEmailValidator({
    label = "Email",
    required: isRequired = () => true
}: {
    label?: string;
    required?: () => boolean;
} = {}) {
    return composeRules<string>([
        isRequired() ? required(`${label} is Required`) : () => null,
        email(`Enter a valid ${label}`),
        max(EMAIL_MAX_LENGTH, `${label} must be at most {{max}} characters`)
    ]);
}

export function buildOtpValidator({
    label = "Verification code",
    length = 6
}: {
    label?: string;
    length?: number | (() => number);
} = {}) {
    const lengthValue = typeof length === 'function' ? length() : length;
    return composeRules<string>([
        required(`${label} is Required`),
        (value: string) => {
            const trimmed = value?.trim() || '';
            if (trimmed.length === 0) return null;
            if (trimmed.length !== lengthValue) {
                return `${label} must be ${lengthValue} digits`;
            }
            if (!/^\d+$/.test(trimmed)) {
                return `${label} must contain only numbers`;
            }
            return null;
        }
    ]);
}

export function buildPhoneValidator({
    label = "Phone number",
    required: isRequired = () => true,
    defaultCountry = 'IN' as CountryCode
}: {
    label?: string;
    required?: () => boolean;
    defaultCountry?: CountryCode;
} = {}) {
    const rules: Rule<string>[] = [];
    if (isRequired()) {
        rules.push(required(`${label} is Required`));
    }

    if (defaultCountry === 'IN') {
        rules.push((value: string) => {
            const str = value?.trim() || '';
            if (str.length === 0) return null;
            if (!/^\d{10}$/.test(str)) {
                return `${label} must be exactly 10 digits`;
            }
            return null;
        });
    } else {
        rules.push(phone(defaultCountry, `Enter a valid ${label}`));
    }

    return composeRules<string>(rules);
}



export function buildNamePartValidator(
    label: string,
    {
        required: isRequired = () => true,
        minLength,
        maxLength
    }: {
        required?: () => boolean;
        minLength: number;
        maxLength: number;
    }
) {
    return composeRules<string>([
        isRequired() ? required(`${label} is Required`) : () => null,
        min(minLength, `${label} must be at least {{min}} characters`),
        max(maxLength, `${label} must be at most {{max}} characters`)
    ]);
}

export function buildNotNullValidator<T>(message: string) {
    return composeRules<T | null>([
        required(message)
    ]);
}


export function buildPasswordValidator({ label = "Password", required: isRequired = () => true }: { label?: string; required?: () => boolean } = {}) {
    return composeRules<string>([
        isRequired() ? required(`${label} is Required`) : () => null,
        min(PASSWORD_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(PASSWORD_MAX_LENGTH, `${label} must be at most {{max}} characters`)
    ]);
}

/**
 * Validator for new password with strength requirements:
 * - Required
 * - Min/Max length (8-20 characters)
 * - At least one uppercase letter
 * - At least one lowercase letter  
 * - At least one number
 * - At least one special character
 * 
 * Requires TFunction for i18n support. Caller should pass t configured with auth namespace.
 * Uses validations.password.* keys.
 */
export function buildNewPasswordValidator({ t }: { t: TFunction }) {
    return (value: string) => {
        const trimmed = value?.trim() || '';

        // Required check
        if (!trimmed) {
            return t("validations.password.required");
        }

        // Min length check
        if (trimmed.length < PASSWORD_MIN_LENGTH) {
            return t("validations.password.minLength", { min: PASSWORD_MIN_LENGTH });
        }

        // Max length check
        if (trimmed.length > PASSWORD_MAX_LENGTH) {
            return t("validations.password.maxLength", { max: PASSWORD_MAX_LENGTH });
        }

        // Uppercase check
        if (!/[A-Z]/.test(trimmed)) {
            return t("validations.password.uppercase");
        }

        // Lowercase check
        if (!/[a-z]/.test(trimmed)) {
            return t("validations.password.lowercase");
        }

        // Number check
        if (!/[0-9]/.test(trimmed)) {
            return t("validations.password.number");
        }

        // Special character check
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(trimmed)) {
            return t("validations.password.specialChar");
        }

        return null;
    };
}


/**
 * Validator for confirm password - checks if it matches the new password.
 * 
 * Requires TFunction for i18n support and a getter function for the new password value.
 * Caller should pass t configured with auth namespace. Uses validations.password.* keys.
 */
export function buildConfirmPasswordValidator({
    t,
    getNewPassword
}: {
    t: TFunction;
    getNewPassword: () => string;
}) {
    return (value: string) => {
        const trimmed = value?.trim() || '';

        // Required check
        if (!trimmed) {
            return t("validations.password.confirmRequired");
        }

        // Match check
        const newPassword = getNewPassword();
        if (trimmed !== newPassword) {
            return t("validations.password.mismatch");
        }

        return null;
    };
}

export function buildFullNameValidator({
    label = "Name",
    required: isRequired = () => true
}: {
    label?: string;
    required?: () => boolean;
} = {}) {
    const rules: Rule<string>[] = [];
    if (isRequired()) {
        rules.push(required(`${label} is Required.`));
    }
    rules.push(
        noConsecutiveSpaces(`${label} cannot contain consecutive spaces.`),
        noConsecutiveChars('.', `${label} cannot contain consecutive dots.`),
        noConsecutiveChars('-', `${label} cannot contain consecutive hyphens.`),
        noConsecutiveChars("'", `${label} cannot contain consecutive apostrophes.`),
        min(PERSON_FULL_NAME_MIN_LENGTH, `${label} must be at least {{min}} characters long.`),
        max(PERSON_FULL_NAME_MAX_LENGTH, `${label} cannot exceed {{max}} characters.`)
    );
    return composeRules<string>(rules);
}



export function buildDateOfBirthValidator() {
    // empty compose rules
    return composeRules<Date | null>([]);
}

export function buildAddressLine1Validator({
    label = "Address line 1",
    required: isRequired = () => true
}: {
    label?: string;
    required?: () => boolean;
} = {}) {
    const rules: Rule<string>[] = [];
    if (isRequired()) {
        rules.push(required(`${label} is Required`));
    }
    rules.push(
        min(ADDRESS_LINE_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(ADDRESS_LINE_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    return composeRules<string>(rules);
}

export function buildAddressLine2Validator({
    label = "Address line 2",
    required: isRequired = () => false
}: {
    label?: string;
    required?: () => boolean;
} = {}) {
    const rules: Rule<string>[] = [];
    if (isRequired()) {
        rules.push(required(`${label} is Required`));
    }
    rules.push((value: string | null | undefined) => {
        if (!value || value.length === 0) return null;
        if (value.length < ADDRESS_LINE_MIN_LENGTH) {
            return `${label} must be at least ${ADDRESS_LINE_MIN_LENGTH} characters`;
        }
        return null;
    });

    rules.push(
        max(ADDRESS_LINE_MAX_LENGTH, `${label} must not exceed {{max}} characters`)
    );
    return composeRules<string>(rules);
}



export function buildLocationValidator({
    label = "Location",
    required: isRequired = () => true,
    minLength = 2,
    maxLength = 60
}: {
    label?: string;
    required?: () => boolean;
    minLength?: number;
    maxLength?: number;
} = {}) {
    const rules: Rule<string>[] = [];

    if (isRequired()) {
        rules.push(required(`${label} is Required`));
    }

    rules.push(
        min(minLength, `${label} must be at least {{min}} characters`),
        max(maxLength, `${label} must not exceed {{max}} characters`)
    );

    return composeRules<string>(rules);
}


export function buildCityValidator({
    required: isRequired = () => true
}: {
    required?: () => boolean;
} = {}) {
    return buildLocationValidator({
        label: "City",
        required: isRequired,
        minLength: CITY_MIN_LENGTH,
        maxLength: CITY_MAX_LENGTH
    });
}

export function buildStateValidator({
    required: isRequired = () => true
}: {
    required?: () => boolean;
} = {}) {
    return buildLocationValidator({
        label: "State",
        required: isRequired,
        minLength: STATE_MIN_LENGTH,
        maxLength: STATE_MAX_LENGTH
    });
}

export function buildCountryValidator({
    required: isRequired = () => true
}: {
    required?: () => boolean;
} = {}) {
    return buildLocationValidator({
        label: "Country",
        required: isRequired,
        minLength: COUNTRY_MIN_LENGTH,
        maxLength: COUNTRY_MAX_LENGTH
    });
}


export function buildStringValidator({
    label = "Field",
    required: isRequired = () => true,
    minLength = 0,
    maxLength = 255
}: {
    label?: string;
    required?: () => boolean;
    minLength?: number;
    maxLength?: number;
} = {}) {
    const rules: Rule<string>[] = [];
    if (isRequired()) {
        rules.push(required(`${label} is Required.`));
    }
    rules.push(
        min(minLength, `${label} must be at least {{min}} characters.`),
        max(maxLength, `${label} must not exceed {{max}} characters.`)
    );
    return composeRules<string>(rules);
}

export function buildStringValidatorFn({
    label = "Field",
    required: isRequired = () => true,
    minLength: minLengthFn = () => 0,
    maxLength: maxLengthFn = () => 255
}: {
    label?: string;
    required?: (() => boolean) | boolean;
    minLength?: (() => number) | number;
    maxLength?: (() => number) | number;
} = {}) {
    const rules: Rule<string>[] = [];
    const requiredValue = typeof isRequired === 'function' ? isRequired() : isRequired;
    if (requiredValue) {
        rules.push(required(`${label} is Required.`));
    }
    const minLengthValue = typeof minLengthFn === 'function' ? minLengthFn() : minLengthFn;
    const maxLengthValue = typeof maxLengthFn === 'function' ? maxLengthFn() : maxLengthFn;
    rules.push(
        min(minLengthValue, `${label} must be at least {{min}} characters.`),
        max(maxLengthValue, `${label} must not exceed {{max}} characters.`)
    );
    return composeRules<string>(rules);
}






export function buildPincodeValidator({
    label = "Pincode",
    required: isRequired = () => false,
    minLength = PINCODE_MIN_LENGTH,
    maxLength = PINCODE_MAX_LENGTH
}: {
    label?: string;
    required?: () => boolean;
    minLength?: number;
    maxLength?: number;
} = {}) {
    const rules: Rule<string>[] = [];

    if (isRequired()) {
        rules.push(required(`${label} is Required`));
    }

    rules.push((value: string | null | undefined) => {
        const str = value?.trim() || '';
        if (str.length === 0) return null;

        if (minLength === maxLength && str.length !== minLength) {
            return `${label} must be exactly ${minLength} digits`;
        }
        if (str.length < minLength) {
            return `${label} must be at least ${minLength} digits`;
        }
        if (str.length > maxLength) {
            return `${label} must not exceed ${maxLength} digits`;
        }

        // Numeric validation only
        const numericRegex = /^[0-9]+$/;
        if (!numericRegex.test(str)) {
            return `${label} must contain only digits`;
        }

        return null;
    });
    return composeRules<string>(rules);
}

export function buildDateNotInFutureValidator({
    label = "Date"
}: {
    label?: string;
} = {}) {
    return composeRules<Date | null>([
        (value: Date | null) => {
            if (!value) return null;
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const checkDate = new Date(value);
            checkDate.setHours(0, 0, 0, 0);

            if (checkDate > today) {
                return `${label} cannot be in the future`;
            }
            return null;
        }
    ]);
}

export function buildNumberRangeValidator({
    label = "Value",
    min,
    max,
    required: isRequired = () => false
}: {
    label?: string;
    min?: number;
    max?: number;
    required?: () => boolean;
} = {}) {
    return composeRules<string>([
        isRequired() ? required(`${label} is Required`) : () => null,
        (value: string) => {
            if (!value) return null;
            const num = Number(value);
            if (isNaN(num)) return `${label} must be a valid number`;

            if (min !== undefined && num < min) {
                return `${label} must be at least ${min}`;
            }
            if (max !== undefined && num > max) {
                return `${label} must be at most ${max}`;
            }
            return null;
        }
    ]);
}


/**
 * Validator for website/URL using the specified regex.
 */
export function buildWebsiteValidator({
    label = "Website",
    required: isRequired = () => false,
    minLength,
    maxLength
}: {
    label?: string;
    required?: () => boolean;
    minLength?: number;
    maxLength?: number;
} = {}) {
    return composeRules<string>([
        isRequired() ? required(`${label} is Required`) : () => null,
        (value: string) => {
            const trimmed = value?.trim() || '';
            if (trimmed.length === 0) return null;

            // User provided regex for URL validation
            // ^(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+(\.[a-zA-Z]{2,6})+([\/\w\-.?=&]*)*\/?$
            const websiteRegex = /^(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+(\.[a-zA-Z]{2,6})+([\/\w\-.?=&]*)*\/?$/;
            if (!websiteRegex.test(trimmed)) {
                return `Enter a valid ${label}`;
            }
            return null;
        },
        minLength !== undefined ? min(minLength, `${label} must be at least {{min}} characters`) : () => null,
        maxLength !== undefined ? max(maxLength, `${label} must be at most {{max}} characters`) : () => null,
    ]);
}


