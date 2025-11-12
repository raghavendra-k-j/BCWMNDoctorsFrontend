import { formatTemplate } from "./format-template";
import { validateEmail } from './email-validation';
import { validatePhone } from './phone-validation';
import {
    FACILITY_NAME_MIN_LENGTH,
    FACILITY_NAME_MAX_LENGTH,
    ADDRESS_LINE1_MIN_LENGTH,
    ADDRESS_LINE1_MAX_LENGTH,
    CITY_MIN_LENGTH,
    CITY_MAX_LENGTH,
    STATE_MIN_LENGTH,
    STATE_MAX_LENGTH,
    COUNTRY_MIN_LENGTH,
    COUNTRY_MAX_LENGTH,
    INACTIVE_REASON_MIN_LENGTH,
    INACTIVE_REASON_MAX_LENGTH,
} from '../common/const/facility-const';

export function validateFacilityName({
    value,
    label = "Facility Name",
    required = true,
    requiredError = '{label} is required',
    minLengthError = '{label} must be at least {minLength} characters',
    maxLengthError = '{label} must be at most {maxLength} characters'
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    minLengthError?: string;
    maxLengthError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < FACILITY_NAME_MIN_LENGTH) {
        return formatTemplate(minLengthError, { label, minLength: FACILITY_NAME_MIN_LENGTH });
    }
    if (trimmed.length > FACILITY_NAME_MAX_LENGTH) {
        return formatTemplate(maxLengthError, { label, maxLength: FACILITY_NAME_MAX_LENGTH });
    }

    return null;
}

export function validateFacilityType({
    value,
    label = "Facility Type",
    required = true,
    requiredError = '{label} is required',
    invalidValueError = '{label} must be either Clinic or Hospital'
}: {
    value: string | undefined;
    label?: string;
    required?: boolean;
    requiredError?: string;
    invalidValueError?: string;
}): string | null {
    if (required && !value) return formatTemplate(requiredError, { label });
    if (!required && !value) return null;

    if (value !== "clinic" && value !== "hospital") {
        return formatTemplate(invalidValueError, { label });
    }

    return null;
}

export function validateAddressLine1({
    value,
    label = "Address Line 1",
    required = true,
    requiredError = '{label} is required',
    minLengthError = '{label} must be at least {minLength} characters',
    maxLengthError = '{label} must be at most {maxLength} characters'
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    minLengthError?: string;
    maxLengthError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < ADDRESS_LINE1_MIN_LENGTH) {
        return formatTemplate(minLengthError, { label, minLength: ADDRESS_LINE1_MIN_LENGTH });
    }
    if (trimmed.length > ADDRESS_LINE1_MAX_LENGTH) {
        return formatTemplate(maxLengthError, { label, maxLength: ADDRESS_LINE1_MAX_LENGTH });
    }

    return null;
}

export function validateCity({
    value,
    label = "City",
    required = true,
    requiredError = '{label} is required',
    minLengthError = '{label} must be at least {minLength} characters',
    maxLengthError = '{label} must be at most {maxLength} characters'
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    minLengthError?: string;
    maxLengthError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < CITY_MIN_LENGTH) {
        return formatTemplate(minLengthError, { label, minLength: CITY_MIN_LENGTH });
    }
    if (trimmed.length > CITY_MAX_LENGTH) {
        return formatTemplate(maxLengthError, { label, maxLength: CITY_MAX_LENGTH });
    }

    return null;
}

export function validateState({
    value,
    label = "State",
    required = true,
    requiredError = '{label} is required',
    minLengthError = '{label} must be at least {minLength} characters',
    maxLengthError = '{label} must be at most {maxLength} characters'
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    minLengthError?: string;
    maxLengthError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < STATE_MIN_LENGTH) {
        return formatTemplate(minLengthError, { label, minLength: STATE_MIN_LENGTH });
    }
    if (trimmed.length > STATE_MAX_LENGTH) {
        return formatTemplate(maxLengthError, { label, maxLength: STATE_MAX_LENGTH });
    }

    return null;
}

export function validatePincode({
    value,
    label = "Pincode",
    required = true,
    requiredError = '{label} is required',
    invalidFormatError = '{label} must be a 6-digit number'
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    invalidFormatError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    const pincodeRegex = /^[0-9]{6}$/;
    if (!pincodeRegex.test(trimmed)) return formatTemplate(invalidFormatError, { label });

    return null;
}

export function validateCountry({
    value,
    label = "Country",
    required = true,
    requiredError = '{label} is required',
    minLengthError = '{label} must be at least {minLength} characters',
    maxLengthError = '{label} must be at most {maxLength} characters'
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    minLengthError?: string;
    maxLengthError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < COUNTRY_MIN_LENGTH) {
        return formatTemplate(minLengthError, { label, minLength: COUNTRY_MIN_LENGTH });
    }
    if (trimmed.length > COUNTRY_MAX_LENGTH) {
        return formatTemplate(maxLengthError, { label, maxLength: COUNTRY_MAX_LENGTH });
    }

    return null;
}

// ✅ Reusing validatePhone from phone-validation
export function validateContactNumber({
    value,
    label = "Contact Number",
    required = false
}: {
    value: string;
    label?: string;
    required?: boolean;
}): string | null {
    return validatePhone({ value, required, label });
}

export function validateWebsite({
    value,
    label = "Website",
    required = false,
    requiredError = '{label} is required',
    invalidFormatError = '{label} must be a valid URL'
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    invalidFormatError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    const urlRegex = /^(https?:\/\/)?([\w\-]+\.)+[a-z]{2,}(\/\S*)?$/;
    if (!urlRegex.test(trimmed)) return formatTemplate(invalidFormatError, { label });

    return null;
}

// ✅ Reusing validateEmail from email-validation
export function validateFacilityEmail({
    value,
    label = "Email",
    required = false
}: {
    value: string;
    label?: string;
    required?: boolean;
}): string | null {
    return validateEmail({ value, required, label });
}

export function validateStatus({
    value,
    label = "Status",
    required = true,
    requiredError = '{label} is required',
    invalidValueError = '{label} must be either Active or Inactive'
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    invalidValueError?: string;
}): string | null {
    if (required && !value) return formatTemplate(requiredError, { label });
    if (!required && !value) return null;

    if (value !== "Active" && value !== "Inactive") return formatTemplate(invalidValueError, { label });

    return null;
}

export function validateInactiveReason({
    value,
    label = "Inactive Reason",
    required = false,
    requiredError = '{label} is required when status is inactive',
    minLengthError = '{label} must be at least {minLength} characters',
    maxLengthError = '{label} must be at most {maxLength} characters'
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    minLengthError?: string;
    maxLengthError?: string;
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < INACTIVE_REASON_MIN_LENGTH) {
        return formatTemplate(minLengthError, { label, minLength: INACTIVE_REASON_MIN_LENGTH });
    }
    if (trimmed.length > INACTIVE_REASON_MAX_LENGTH) {
        return formatTemplate(maxLengthError, { label, maxLength: INACTIVE_REASON_MAX_LENGTH });
    }

    return null;
}

