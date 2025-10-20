import { NAME_PART_MAX_LENGTH, NAME_PART_MIN_LENGTH } from '../common/const/common-entity-const';
import {
    DOCTOR_QUALIFICATION_MAX_LENGTH,
    DOCTOR_QUALIFICATION_MIN_LENGTH,
    DOCTOR_REGISTRATION_NO_MAX_LENGTH,
    DOCTOR_REGISTRATION_NO_MIN_LENGTH,
    DOCTOR_SPECIALITY_MAX_LENGTH,
    DOCTOR_SPECIALITY_MIN_LENGTH,
    USERNAME_MAX_LENGTH,
    USERNAME_MIN_LENGTH
} from '../common/const/user-const';
import type { Gender } from '../common/models/gender';
import type { RoleLookupItem } from '../common/models/role-lookup-item';

<<<<<<< HEAD
export function formatTemplate(template: string, replacements: { [k: string]: string | number }) {
=======
function formatTemplate(template: string, replacements: { [k: string]: string | number }) {
>>>>>>> feature/forgot-and-change-password
    return Object.keys(replacements).reduce((s, key) => {
        const re = new RegExp(`\\{${key}\\}`, 'g');
        return s.replace(re, String(replacements[key]));
    }, template);
}

export function validateDoctorSpeciality({
    value,
    label = "Speciality",
    required = true,
    minLength = DOCTOR_SPECIALITY_MIN_LENGTH,
    maxLength = DOCTOR_SPECIALITY_MAX_LENGTH,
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

export function validateDoctorQualification({
    value,
    label = "Qualification",
    required = true,
    minLength = DOCTOR_QUALIFICATION_MIN_LENGTH,
    maxLength = DOCTOR_QUALIFICATION_MAX_LENGTH,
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

export function validateDoctorRegistrationNo({
    value,
    label = "Registration Number",
    required = true,
    minLength = DOCTOR_REGISTRATION_NO_MIN_LENGTH,
    maxLength = DOCTOR_REGISTRATION_NO_MAX_LENGTH,
    requiredError = '{label} is required',
    invalidFormatError = '{label} can only contain letters, numbers, spaces, and hyphens',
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
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < minLength) return formatTemplate(minLengthError, { label, minLength });
    if (trimmed.length > maxLength) return formatTemplate(maxLengthError, { label, maxLength });

    const regNoRegex = /^[A-Za-z0-9\s\-]+$/;
    if (!regNoRegex.test(trimmed)) return formatTemplate(invalidFormatError, { label });

    return null;
}

export function validateCareerStartDate({
    value,
    label = "Career Start Date",
    required = true,
    requiredError = '{label} is required',
    invalidDateError = '{label} must be a valid date',
<<<<<<< HEAD
    minDate,
    minDateError = '{label} cannot be before {minDate}',
    referenceDate = new Date()
=======
    futureDateError = '{label} cannot be in the future'
>>>>>>> feature/forgot-and-change-password
}: {
    value: string;
    label?: string;
    required?: boolean;
    requiredError?: string;
    invalidDateError?: string;
<<<<<<< HEAD
    minDate?: Date;
    minDateError?: string;
    referenceDate?: Date;
=======
    futureDateError?: string;
>>>>>>> feature/forgot-and-change-password
}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;

    const date = new Date(trimmed);
    if (isNaN(date.getTime())) return formatTemplate(invalidDateError, { label });

<<<<<<< HEAD
    // Default minimum date is 70 years ago from the reference date
    const defaultMinDate = new Date(referenceDate);
    defaultMinDate.setFullYear(defaultMinDate.getFullYear() - 70);
    defaultMinDate.setHours(0, 0, 0, 0);
    
    const effectiveMinDate = minDate || defaultMinDate;
    
    if (date < effectiveMinDate) {
        return formatTemplate(minDateError, { 
            label, 
            minDate: effectiveMinDate.toLocaleDateString() 
        });
    }

    return null;
}export function validateGender({
=======
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date > today) return formatTemplate(futureDateError, { label });

    return null;
}

export function validateGender({
>>>>>>> feature/forgot-and-change-password
    value,
    label = "Gender",
    required = true,
    requiredError = '{label} is required',
}: {
    value: Gender | null;
    label?: string;
    required?: boolean;
    requiredError?: string;
}): string | null {
    if (required && (value === null || value === undefined)) return formatTemplate(requiredError, { label });
    return null;
}

export function validateRole({
    value,
    label = "Role",
    required = true,
    requiredError = '{label} is required',
}: {
    value: RoleLookupItem | null;
    label?: string;
    required?: boolean;
    requiredError?: string;
}): string | null {
    if (required && (value === null || value === undefined)) return formatTemplate(requiredError, { label });
    return null;
}

export function validateNamePart({
    value,
    label,
    required = true,
    minLength = NAME_PART_MIN_LENGTH,
    maxLength = NAME_PART_MAX_LENGTH,
    requiredError = '{label} is required',
    minLengthError = '{label} must be at least {minLength} characters',
    maxLengthError = '{label} must be at most {maxLength} characters'
}: {
    value: string;
    label: string;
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
    if (/\s\s/.test(trimmed)) return formatTemplate('{label} cannot contain consecutive spaces', { label });

    const invalidCharsRegex = /[^\p{L}\p{M}\s'\-\.]/u;
    if (invalidCharsRegex.test(trimmed)) return formatTemplate('{label} can only contain letters, spaces, hyphens, apostrophes, and periods', { label });

    return null;
}

export function validateUsername({
    value,
    label = "Username",
    required = true,
    minLength = USERNAME_MIN_LENGTH,
    maxLength = USERNAME_MAX_LENGTH,
    requiredError = '{label} is required',
    invalidFormatError = '{label} can only contain letters, numbers, underscores, hyphens, and periods',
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
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return formatTemplate(requiredError, { label });
    if (!required && trimmed.length === 0) return null;
    if (trimmed.length < minLength) return formatTemplate(minLengthError, { label, minLength });
    if (trimmed.length > maxLength) return formatTemplate(maxLengthError, { label, maxLength });

    const usernameRegex = /^[A-Za-z0-9._-]+$/;
    if (!usernameRegex.test(trimmed)) return formatTemplate(invalidFormatError, { label });

    return null;
}
