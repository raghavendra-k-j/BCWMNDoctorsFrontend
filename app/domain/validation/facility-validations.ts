import { formatTemplate } from "./format-template";

import { validateEmail } from './email-validation';

export function validateFacilityName({
    value,
    label = "Facility Name",
    required = true,
    minLength = 1,
    maxLength = 100,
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

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < minLength) return formatTemplate(minLengthError, { label, minLength });
    if (trimmed.length > maxLength) return formatTemplate(maxLengthError, { label, maxLength });

    return null;
}

export function validateFacilityType({
    value,
    label = "Facility Type",
    required = true,
    requiredError = '{label} is required',
    invalidValueError = '{label} must be either Clinic or Hospital'
}: {
    // value: string;
     value: string | undefined;   // <-- changed
    label?: string;
    required?: boolean;
    requiredError?: string;
    invalidValueError?: string;
}): string | null {
    if (required && !value) return formatTemplate(requiredError, { label });
    if (!required && !value) return null;


    // if (value !== "Clinic" && value !== "Hospital") return formatTemplate(invalidValueError, { label });
      // compare with lowercase enum values
    if (value !== "clinic" && value !== "hospital") {
        return formatTemplate(invalidValueError, { label });
    }


    return null;
}

export function validateAddressLine1({
    value,
    label = "Address Line 1",
    required = true,
    minLength = 1,
    maxLength = 200,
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

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < minLength) return formatTemplate(minLengthError, { label, minLength });
    if (trimmed.length > maxLength) return formatTemplate(maxLengthError, { label, maxLength });

    return null;
}

export function validateCity({
    value,
    label = "City",
    required = true,
    minLength = 1,
    maxLength = 50,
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

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < minLength) return formatTemplate(minLengthError, { label, minLength });
    if (trimmed.length > maxLength) return formatTemplate(maxLengthError, { label, maxLength });

    return null;
}

export function validateState({
    value,
    label = "State",
    required = true,
    minLength = 1,
    maxLength = 50,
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

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < minLength) return formatTemplate(minLengthError, { label, minLength });
    if (trimmed.length > maxLength) return formatTemplate(maxLengthError, { label, maxLength });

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
    minLength = 1,
    maxLength = 50,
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

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < minLength) return formatTemplate(minLengthError, { label, minLength });
    if (trimmed.length > maxLength) return formatTemplate(maxLengthError, { label, maxLength });

    return null;
}

export function validateContactNumber({
    value,
    label = "Contact Number",
    required = false,
    requiredError = '{label} is required',
    invalidFormatError = '{label} must be a valid contact number (10  digits)'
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

    const contactRegex = /^[0-9+\-\s]{10,15}$/;
    if (!contactRegex.test(trimmed)) return formatTemplate(invalidFormatError, { label });

    return null;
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
// export function validateFacilityEmail({
//     value,
//     label = "Email",
//     required = false,
//     requiredError = '{label} is required',
//     invalidFormatError = '{label} must be a valid email address'
// }: {
//     value: string;
//     label?: string;
//     required?: boolean;
//     requiredError?: string;
//     invalidFormatError?: string;
// }): string | null {
//     const trimmed = value.trim();

//     if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
//     if (!required && trimmed.length === 0) return null;

//     const emailRegex = /^\S+@\S+$/i;
//     if (!emailRegex.test(trimmed)) return formatTemplate(invalidFormatError, { label });

//     return null;
// }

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
    minLength = 1,
    maxLength = 200,
    requiredError = '{label} is required when status is inactive',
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

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < minLength) return formatTemplate(minLengthError, { label, minLength });
    if (trimmed.length > maxLength) return formatTemplate(maxLengthError, { label, maxLength });

    return null;
}
export function validateFacilityLogo({
    file,
    maxSizeMB = 5,
    allowedTypes = ["image/jpeg", "image/png", "image/gif"]
}: {
    file: File | null;
    maxSizeMB?: number;
    allowedTypes?: string[];
}): string | null {

    // ✅ If no file selected → no error (logo is optional)
    if (!file) return null;

    // ✅ Check size
    if (file.size > maxSizeMB * 1024 * 1024) {
        return `Logo file size should not exceed ${maxSizeMB}MB.`;
    }

    // ✅ Check file type
    if (!allowedTypes.includes(file.type)) {
        return `Invalid file type. Allowed formats: JPG, PNG, GIF.`;
    }

    return null;
}

