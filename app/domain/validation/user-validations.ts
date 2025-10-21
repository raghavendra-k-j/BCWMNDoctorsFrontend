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

export function validateDoctorSpeciality(value: string, required: boolean = true): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) {
        return 'Speciality is required';
    }

    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < DOCTOR_SPECIALITY_MIN_LENGTH) return `Speciality must be at least ${DOCTOR_SPECIALITY_MIN_LENGTH} characters`;
    if (trimmed.length > DOCTOR_SPECIALITY_MAX_LENGTH) return `Speciality must be at most ${DOCTOR_SPECIALITY_MAX_LENGTH} characters`;

    return null;
}

export function validateDoctorQualification(value: string, required: boolean = true): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return 'Qualification is required';
    if (!required && trimmed.length === 0) return null;
    if (trimmed.length < DOCTOR_QUALIFICATION_MIN_LENGTH) return `Qualification must be at least ${DOCTOR_QUALIFICATION_MIN_LENGTH} characters`;
    if (trimmed.length > DOCTOR_QUALIFICATION_MAX_LENGTH) return `Qualification must be at most ${DOCTOR_QUALIFICATION_MAX_LENGTH} characters`;

    return null;
}

export function validateDoctorRegistrationNo(value: string, required: boolean = true): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return 'Registration Number is required';
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < DOCTOR_REGISTRATION_NO_MIN_LENGTH) return `Registration Number must be at least ${DOCTOR_REGISTRATION_NO_MIN_LENGTH} characters`;
    if (trimmed.length > DOCTOR_REGISTRATION_NO_MAX_LENGTH) return `Registration Number must be at most ${DOCTOR_REGISTRATION_NO_MAX_LENGTH} characters`;

    const regNoRegex = /^[A-Za-z0-9\s\-]+$/;
    if (!regNoRegex.test(trimmed)) return 'Registration Number can only contain letters, numbers, spaces, and hyphens';

    return null;
}

export function validateCareerStartDate(value: string, required: boolean = true): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return 'Career Start Date is required';
    if (!required && trimmed.length === 0) return null;

    const date = new Date(trimmed);
    if (isNaN(date.getTime())) return 'Career Start Date must be a valid date';

    // Default minimum date is 70 years ago from the reference date
    const referenceDate = new Date();
    const defaultMinDate = new Date(referenceDate);
    defaultMinDate.setFullYear(defaultMinDate.getFullYear() - 70);
    defaultMinDate.setHours(0, 0, 0, 0);

    if (date < defaultMinDate) {
        return `Career Start Date cannot be before ${defaultMinDate.toLocaleDateString()}`;
    }

    return null;
}

export function validateGender(value: Gender | null, required: boolean = true): string | null {
    if (required && (value === null || value === undefined)) return 'Gender is required';
    return null;
}

export function validateRole(value: RoleLookupItem | null, required: boolean = true): string | null {
    if (required && (value === null || value === undefined)) return 'Role is required';
    return null;
}

export function validateNamePart(value: string, required: boolean = true): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return 'Name is required';
    if (!required && trimmed.length === 0) return null;

    if (trimmed.length < NAME_PART_MIN_LENGTH) return `Name must be at least ${NAME_PART_MIN_LENGTH} characters`;
    if (trimmed.length > NAME_PART_MAX_LENGTH) return `Name must be at most ${NAME_PART_MAX_LENGTH} characters`;
    if (/\s\s/.test(trimmed)) return 'Name cannot contain consecutive spaces';

    const invalidCharsRegex = /[^\p{L}\p{M}\s'\-\.]/u;
    if (invalidCharsRegex.test(trimmed)) return 'Name can only contain letters, spaces, hyphens, apostrophes, and periods';

    return null;
}

export function validateUsername(value: string, required: boolean = true): string | null {
    const trimmed = value.trim();

    if (required && trimmed.length === 0) return 'Username is required';
    if (!required && trimmed.length === 0) return null;
    if (trimmed.length < USERNAME_MIN_LENGTH) return `Username must be at least ${USERNAME_MIN_LENGTH} characters`;
    if (trimmed.length > USERNAME_MAX_LENGTH) return `Username must be at most ${USERNAME_MAX_LENGTH} characters`;

    const usernameRegex = /^[A-Za-z0-9._-]+$/;
    if (!usernameRegex.test(trimmed)) return 'Username can only contain letters, numbers, underscores, hyphens, and periods';

    return null;
}
