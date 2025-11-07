import { formatDate } from '@/core/utils/date-fmt';
import { PERSON_NAME_PART_MAX_LENGTH, PERSON_NAME_PART_MIN_LENGTH } from '../common/const/common-entity-const';
import {
    CAREER_START_DATE_MIN_YEARS_AGO,
    DOCTOR_QUALIFICATION_MAX_LENGTH,
    DOCTOR_QUALIFICATION_MIN_LENGTH,
    DOCTOR_REGISTRATION_NO_MAX_LENGTH,
    DOCTOR_REGISTRATION_NO_MIN_LENGTH,
    DOCTOR_SPECIALITY_MAX_LENGTH,
    DOCTOR_SPECIALITY_MIN_LENGTH,
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    USERNAME_MAX_LENGTH,
    USERNAME_MIN_LENGTH
} from '../common/const/staff-const';
import type { Gender } from '../common/models/gender';
import type { RoleLookupItem } from '../common/models/role-lookup-item';
import { validateEmail } from './email-validation';
import { validatePhone } from './phone-validation';

export function validateStaffNamePart(value: string, label: string, { required = true }: { required?: boolean } = {}): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return `${label} is required`;
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < PERSON_NAME_PART_MIN_LENGTH) return `${label} must be at least ${PERSON_NAME_PART_MIN_LENGTH} characters`;
    if (trimmed.length > PERSON_NAME_PART_MAX_LENGTH) return `${label} must be at most ${PERSON_NAME_PART_MAX_LENGTH} characters`;
    if (/\s\s/.test(trimmed)) return `${label} cannot contain consecutive spaces`;

    const invalidCharsRegex = /[^\p{L}\p{M}\s'\-\.]/u;
    if (invalidCharsRegex.test(trimmed)) return `${label} can only contain letters, spaces, hyphens, apostrophes, and periods`;

    return null;
}

export function validateStaffUserName(value: string): string | null {
    const trimmed = value.trim();

    if (trimmed.length === 0) return 'Username is required';
    if (trimmed.length < USERNAME_MIN_LENGTH) return `Username must be at least ${USERNAME_MIN_LENGTH} characters`;
    if (trimmed.length > USERNAME_MAX_LENGTH) return `Username must be at most ${USERNAME_MAX_LENGTH} characters`;

    const usernameRegex = /^[A-Za-z0-9._-]+$/;
    if (!usernameRegex.test(trimmed)) return 'Username can only contain letters, numbers, underscores, hyphens, and periods';

    return null;
}

export function validateUserEmail(value: string): string | null {
    return validateEmail({ value, required: true });
}

export function validateUserPhone(value: string): string | null {
    return validatePhone({ value, required: false });
}

export function validateUserGender(value: Gender | null): string | null {
    if (value === null) return 'Gender is required';
    return null;
}

export function validateUserRole(value: RoleLookupItem | null): string | null {
    if (value === null) return 'Role is required';
    return null;
}

export function validateUserSpeciality(value: string): string | null {
    const trimmed = value.trim();

    if (trimmed.length === 0) return null;

    if (trimmed.length < DOCTOR_SPECIALITY_MIN_LENGTH) return `Speciality must be at least ${DOCTOR_SPECIALITY_MIN_LENGTH} characters`;
    if (trimmed.length > DOCTOR_SPECIALITY_MAX_LENGTH) return `Speciality must be at most ${DOCTOR_SPECIALITY_MAX_LENGTH} characters`;

    return null;
}

export function validateUserQualification(value: string): string | null {
    const trimmed = value.trim();

    if (trimmed.length === 0) return null;
    if (trimmed.length < DOCTOR_QUALIFICATION_MIN_LENGTH) return `Qualification must be at least ${DOCTOR_QUALIFICATION_MIN_LENGTH} characters`;
    if (trimmed.length > DOCTOR_QUALIFICATION_MAX_LENGTH) return `Qualification must be at most ${DOCTOR_QUALIFICATION_MAX_LENGTH} characters`;

    return null;
}

export function validateUserRegistrationNo(value: string): string | null {
    const trimmed = value.trim();

    if (trimmed.length === 0) return null;

    if (trimmed.length < DOCTOR_REGISTRATION_NO_MIN_LENGTH) return `Registration Number must be at least ${DOCTOR_REGISTRATION_NO_MIN_LENGTH} characters`;
    if (trimmed.length > DOCTOR_REGISTRATION_NO_MAX_LENGTH) return `Registration Number must be at most ${DOCTOR_REGISTRATION_NO_MAX_LENGTH} characters`;

    const regNoRegex = /^[A-Za-z0-9\s\-]+$/;
    if (!regNoRegex.test(trimmed)) return 'Registration Number can only contain letters, numbers, spaces, and hyphens';

    return null;
}
export function validateUserCareerStartDate(value: Date | null, isEdit: boolean = false, previousDate: Date | null): string | null {
    if (value === null) return null;

    const date = value;
    if (isNaN(date.getTime())) return 'Career Start Date must be a valid date';

    // Use previous date as reference if editing and previous date is provided
    const referenceDate = isEdit && previousDate ? new Date(previousDate) : new Date();
    const defaultMinDate = new Date(referenceDate);
    defaultMinDate.setFullYear(defaultMinDate.getFullYear() - CAREER_START_DATE_MIN_YEARS_AGO);
    defaultMinDate.setHours(0, 0, 0, 0);

    if (date < defaultMinDate) {
        return `Career Start Date cannot be before ${formatDate(defaultMinDate)}`;
    }

    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (date > today) {
        return 'Career Start Date cannot be in the future';
    }

    return null;
}

export function validateUserPassword(value: string): string | null {
    const trimmed = value.trim();

    if (trimmed.length === 0) return 'Password is required';

    if (trimmed.length < PASSWORD_MIN_LENGTH) return `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
    if (trimmed.length > PASSWORD_MAX_LENGTH) return `Password must be at most ${PASSWORD_MAX_LENGTH} characters`;

    // At least one uppercase, one lowercase, one number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(trimmed)) return 'Password must contain at least one uppercase letter, one lowercase letter, and one number';

    return null;
}
