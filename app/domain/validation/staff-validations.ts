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

export function buildUsernameValidator() {
    return composeRules([
        required('Username is required'),
        min(USERNAME_MIN_LENGTH, `Username must be at least {{min}} characters`),
        max(USERNAME_MAX_LENGTH, `Username must be at most {{max}} characters`),
    ]);
}

export function buildSpecialityValidator() {
    return composeRules([
        min(DOCTOR_SPECIALITY_MIN_LENGTH, `Speciality must be at least {{min}} characters`),
        max(DOCTOR_SPECIALITY_MAX_LENGTH, `Speciality must be at most {{max}} characters`)
    ]);
}

export function buildQualificationValidator() {
    return composeRules([
        min(DOCTOR_QUALIFICATION_MIN_LENGTH, `Qualification must be at least {{min}} characters`),
        max(DOCTOR_QUALIFICATION_MAX_LENGTH, `Qualification must be at most {{max}} characters`)
    ]);
}

export function buildRegistrationNoValidator() {
    return composeRules([
        min(DOCTOR_REGISTRATION_NO_MIN_LENGTH, `Registration Number must be at least {{min}} characters`),
        max(DOCTOR_REGISTRATION_NO_MAX_LENGTH, `Registration Number must be at most {{max}} characters`)
    ]);
}

export function buildCareerStartDateValidator(isUpdate: boolean = false, previousDate: Date | null) {
    const referenceDate = isUpdate && previousDate ? new Date(previousDate) : new Date();
    const minDate = new Date(referenceDate);
    minDate.setFullYear(minDate.getFullYear() - CAREER_START_DATE_MIN_YEARS_AGO);
    minDate.setHours(0, 0, 0, 0);

    const maxDate = new Date();
    maxDate.setHours(23, 59, 59, 999);

    return composeRules<Date | null>([
        validDate('Career Start Date must be a valid date'),
        (value) => {
            if (value === null) return null;
            if (value < minDate) {
                return `Career Start Date cannot be before ${formatDate(minDate)}`;
            }
            return null;
        },
        (value) => {
            if (value === null) return null;
            if (value > maxDate) {
                return 'Career Start Date cannot be in the future';
            }
            return null;
        }
    ]);
}