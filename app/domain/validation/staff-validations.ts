import { formatDate } from '@/core/utils/date-fmt';
import {
    CAREER_START_DATE_MIN_YEARS_AGO,
    DOCTOR_QUALIFICATION_MAX_LENGTH,
    DOCTOR_QUALIFICATION_MIN_LENGTH,
    DOCTOR_REGISTRATION_NO_MAX_LENGTH,
    DOCTOR_REGISTRATION_NO_MIN_LENGTH,
    DOCTOR_SPECIALITY_MAX_LENGTH,
    DOCTOR_SPECIALITY_MIN_LENGTH,
    USERNAME_MAX_LENGTH,
    USERNAME_MIN_LENGTH
} from '../common/const/staff-const';

import { required } from "@/core/validation/common";
import { validDate } from "@/core/validation/date";
import { max, min } from '@/core/validation/string';
import { composeRules } from '@/core/validation/validator';

export function buildUsernameValidator({ label = 'Username' }: { label?: string } = {}) {
    return composeRules([
        required(`${label} is required`),
        min(USERNAME_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(USERNAME_MAX_LENGTH, `${label} must be at most {{max}} characters`),
    ]);
}

export function buildSpecialityValidator({ label = 'Speciality', required = () => false }: { label?: string; required?: () => boolean } = {}) {
    return composeRules<string | null | undefined>([
        (value) => required() && (!value || value.trim().length === 0) ? `${label} is required` : null,
        min(DOCTOR_SPECIALITY_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(DOCTOR_SPECIALITY_MAX_LENGTH, `${label} must be at most {{max}} characters`)
    ]);
}

export function buildQualificationValidator({ label = 'Qualification', required = () => false }: { label?: string; required?: () => boolean } = {}) {
    return composeRules<string | null | undefined>([
        (value) => required() && (!value || value.trim().length === 0) ? `${label} is required` : null,
        min(DOCTOR_QUALIFICATION_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(DOCTOR_QUALIFICATION_MAX_LENGTH, `${label} must be at most {{max}} characters`)
    ]);
}

export function buildRegistrationNoValidator({ label = 'Registration Number', required = () => false }: { label?: string; required?: () => boolean } = {}) {
    return composeRules<string | null | undefined>([
        (value) => required() && (!value || value.trim().length === 0) ? `${label} is required` : null,
        min(DOCTOR_REGISTRATION_NO_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(DOCTOR_REGISTRATION_NO_MAX_LENGTH, `${label} must be at most {{max}} characters`)
    ]);
}

export function buildCareerStartDateValidator({ label = 'Career Start Date', isUpdate = false, previousDate = null, required = () => false }: { label?: string; isUpdate?: boolean; previousDate?: Date | null; required?: () => boolean } = {}) {
    const referenceDate = isUpdate && previousDate ? new Date(previousDate) : new Date();
    const minDate = new Date(referenceDate);
    minDate.setFullYear(minDate.getFullYear() - CAREER_START_DATE_MIN_YEARS_AGO);
    minDate.setHours(0, 0, 0, 0);

    const maxDate = new Date();
    maxDate.setHours(23, 59, 59, 999);

    return composeRules<Date | null>([
        (value) => required() && value === null ? `${label} is required` : null,
        validDate(`${label} must be a valid date`),
        (value) => {
            if (value === null) return null;
            if (value < minDate) {
                return `${label} cannot be before ${formatDate(minDate)}`;
            }
            return null;
        },
        (value) => {
            if (value === null) return null;
            if (value > maxDate) {
                return `${label} cannot be in the future`;
            }
            return null;
        }
    ]);
}
