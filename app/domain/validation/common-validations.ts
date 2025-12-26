import { required } from "@/core/validation/common";
import { email, max, min, noConsecutiveChars, noConsecutiveSpaces, phone } from "@/core/validation/string";
import { composeRules, type Rule } from "@/core/validation/validator";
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
        isRequired() ? required(`${label} is required`) : () => null,
        email(`Enter a valid ${label}`),
        max(EMAIL_MAX_LENGTH, `${label} must be at most {{max}} characters`)
    ]);
}

export function buildOtpValidator({
    label = "Verification code",
    length = 6
}: {
    label?: string;
    length?: number;
} = {}) {
    return composeRules<string>([
        required(`${label} is required`),
        (value: string) => {
            const trimmed = value?.trim() || '';
            if (trimmed.length === 0) return null;
            if (trimmed.length !== length) {
                return `${label} must be ${length} digits`;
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
        rules.push(required(`${label} is required`));
    }
    rules.push(phone(defaultCountry, `Enter a valid ${label}`));
    return composeRules<string>(rules);
}


export function buildNamePartValidator(
    label: string,
    { required: isRequired = () => true }: { required?: () => boolean } = {}
) {
    return composeRules<string>([
        isRequired() ? required(`${label} is required`) : () => null,
        min(NAME_PART_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(NAME_PART_MAX_LENGTH, `${label} must be at most {{max}} characters`)
    ]);
}

export function buildNotNullValidator<T>(message: string) {
    return composeRules<T | null>([
        required(message)
    ]);
}


export function buildPasswordValidator({ label = "Password", required: isRequired = () => true }: { label?: string; required?: () => boolean } = {}) {
    return composeRules<string>([
        isRequired() ? required(`${label} is required`) : () => null,
        min(PASSWORD_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(PASSWORD_MAX_LENGTH, `${label} must be at most {{max}} characters`)
    ]);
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
        rules.push(required(`${label} is required.`));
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
        rules.push(required(`${label} is required`));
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
        rules.push(required(`${label} is required`));
    }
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
        rules.push(required(`${label} is required`));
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
        rules.push(required(`${label} is required.`));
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
        rules.push(required(`${label} is required.`));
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
    required: isRequired = () => true,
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
        rules.push(required(`${label} is required`));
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
