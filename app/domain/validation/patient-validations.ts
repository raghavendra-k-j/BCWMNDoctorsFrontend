import {
    EMERGENCY_CONTACT_NAME_MAX_LENGTH,
    EMERGENCY_CONTACT_NAME_MIN_LENGTH,
    PATIENT_ADDRESS_MAX_LENGTH,
    PATIENT_ADDRESS_MIN_LENGTH,
    PATIENT_CITY_MAX_LENGTH,
    PATIENT_CITY_MIN_LENGTH,
    PATIENT_COUNTRY_MAX_LENGTH,
    PATIENT_COUNTRY_MIN_LENGTH,
    PATIENT_FULL_NAME_MAX_LENGTH,
    PATIENT_FULL_NAME_MIN_LENGTH,
    PATIENT_HOSPITAL_NO_MAX_LENGTH,
    PATIENT_HOSPITAL_NO_MIN_LENGTH,
    PATIENT_MAX_AGE_YEARS,
    PATIENT_STATE_MAX_LENGTH,
    PATIENT_STATE_MIN_LENGTH
} from '../common/const/patient-const';
import { validateEmail } from './email-validation';
import { validatePhone } from './phone-validation';

/**
 * Validates patient hospital ID
 */
export function validatePatientHospitalId(value: string): string | null {
    const trimmed = value.trim();

    if (trimmed.length === 0) return 'Hospital ID is required';
    if (trimmed.length < PATIENT_HOSPITAL_NO_MIN_LENGTH) {
        return `Hospital ID must be at least ${PATIENT_HOSPITAL_NO_MIN_LENGTH} characters`;
    }
    if (trimmed.length > PATIENT_HOSPITAL_NO_MAX_LENGTH) {
        return `Hospital ID must be at most ${PATIENT_HOSPITAL_NO_MAX_LENGTH} characters`;
    }

    // Allow alphanumeric with hyphens and underscores
    const hospitalIdRegex = /^[A-Za-z0-9\-_]+$/;
    if (!hospitalIdRegex.test(trimmed)) {
        return 'Hospital ID can only contain letters, numbers, hyphens, and underscores';
    }

    return null;
}

/**
 * Validates patient full name
 */
export function validatePatientFullName(value: string): string | null {
    const trimmed = value.trim();

    if (trimmed.length === 0) return 'Full name is required';
    if (trimmed.length < PATIENT_FULL_NAME_MIN_LENGTH) {
        return `Full name must be at least ${PATIENT_FULL_NAME_MIN_LENGTH} characters`;
    }
    if (trimmed.length > PATIENT_FULL_NAME_MAX_LENGTH) {
        return `Full name must be at most ${PATIENT_FULL_NAME_MAX_LENGTH} characters`;
    }

    // Disallow consecutive spaces
    if (/\s\s/.test(trimmed)) {
        return 'Full name cannot contain consecutive spaces';
    }

    // Allow letters (including unicode), spaces, hyphens, apostrophes, and periods
    const nameRegex = /^[\p{L}\p{M}\s'\-\.]+$/u;
    if (!nameRegex.test(trimmed)) {
        return 'Full name can only contain letters, spaces, hyphens, apostrophes, and periods';
    }

    return null;
}

/**
 * Validates patient date of birth
 */
export function validatePatientDateOfBirth(value: string): string | null {
    if (!value || value.trim().length === 0) return 'Date of birth is required';

    const dob = new Date(value);
    
    // Check if valid date
    if (isNaN(dob.getTime())) return 'Please enter a valid date';

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Cannot be in the future
    if (dob > today) {
        return 'Date of birth cannot be in the future';
    }

    // Calculate age
    const age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    const dayDiff = today.getDate() - dob.getDate();
    
    const actualAge = monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age;

    if (actualAge > PATIENT_MAX_AGE_YEARS) {
        return `Age cannot exceed ${PATIENT_MAX_AGE_YEARS} years. Please verify the date of birth`;
    }

    return null;
}

/**
 * Validates patient phone number
 */
export function validatePatientPhone(value: string): string | null {
    return validatePhone({ value, label: 'Mobile number', required: true });
}

/**
 * Validates patient WhatsApp number (optional)
 */
export function validatePatientWhatsApp(value: string): string | null {
    return validatePhone({ value, label: 'WhatsApp number', required: false });
}

/**
 * Validates patient email (optional)
 */
export function validatePatientEmail(value: string): string | null {
    return validateEmail({ value, label: 'Email address', required: false });
}

/**
 * Validates patient address
 */
export function validatePatientAddress(value: string): string | null {
    const trimmed = value.trim();

    if (trimmed.length === 0) return 'Address is required';
    if (trimmed.length < PATIENT_ADDRESS_MIN_LENGTH) {
        return `Address must be at least ${PATIENT_ADDRESS_MIN_LENGTH} characters`;
    }
    if (trimmed.length > PATIENT_ADDRESS_MAX_LENGTH) {
        return `Address must be at most ${PATIENT_ADDRESS_MAX_LENGTH} characters`;
    }

    return null;
}

/**
 * Validates patient city
 */
export function validatePatientCity(value: string): string | null {
    const trimmed = value.trim();

    if (trimmed.length === 0) return 'City is required';
    if (trimmed.length < PATIENT_CITY_MIN_LENGTH) {
        return `City must be at least ${PATIENT_CITY_MIN_LENGTH} characters`;
    }
    if (trimmed.length > PATIENT_CITY_MAX_LENGTH) {
        return `City must be at most ${PATIENT_CITY_MAX_LENGTH} characters`;
    }

    // Allow letters, spaces, hyphens, and periods
    const cityRegex = /^[\p{L}\p{M}\s'\-\.]+$/u;
    if (!cityRegex.test(trimmed)) {
        return 'City can only contain letters, spaces, hyphens, and periods';
    }

    return null;
}

/**
 * Validates patient state
 */
export function validatePatientState(value: string): string | null {
    const trimmed = value.trim();

    if (trimmed.length === 0) return 'State is required';
    if (trimmed.length < PATIENT_STATE_MIN_LENGTH) {
        return `State must be at least ${PATIENT_STATE_MIN_LENGTH} characters`;
    }
    if (trimmed.length > PATIENT_STATE_MAX_LENGTH) {
        return `State must be at most ${PATIENT_STATE_MAX_LENGTH} characters`;
    }

    // Allow letters, spaces, hyphens, and periods
    const stateRegex = /^[\p{L}\p{M}\s'\-\.]+$/u;
    if (!stateRegex.test(trimmed)) {
        return 'State can only contain letters, spaces, hyphens, and periods';
    }

    return null;
}

/**
 * Validates patient country
 */
export function validatePatientCountry(value: string): string | null {
    const trimmed = value.trim();

    if (trimmed.length === 0) return 'Country is required';
    if (trimmed.length < PATIENT_COUNTRY_MIN_LENGTH) {
        return `Country must be at least ${PATIENT_COUNTRY_MIN_LENGTH} characters`;
    }
    if (trimmed.length > PATIENT_COUNTRY_MAX_LENGTH) {
        return `Country must be at most ${PATIENT_COUNTRY_MAX_LENGTH} characters`;
    }

    // Allow letters, spaces, hyphens, and periods
    const countryRegex = /^[\p{L}\p{M}\s'\-\.]+$/u;
    if (!countryRegex.test(trimmed)) {
        return 'Country can only contain letters, spaces, hyphens, and periods';
    }

    return null;
}

/**
 * Validates emergency contact name (optional)
 */
export function validateEmergencyContactName(value: string): string | null {
    const trimmed = value.trim();

    // Optional field
    if (trimmed.length === 0) return null;

    if (trimmed.length < EMERGENCY_CONTACT_NAME_MIN_LENGTH) {
        return `Emergency contact name must be at least ${EMERGENCY_CONTACT_NAME_MIN_LENGTH} characters`;
    }
    if (trimmed.length > EMERGENCY_CONTACT_NAME_MAX_LENGTH) {
        return `Emergency contact name must be at most ${EMERGENCY_CONTACT_NAME_MAX_LENGTH} characters`;
    }

    // Disallow consecutive spaces
    if (/\s\s/.test(trimmed)) {
        return 'Emergency contact name cannot contain consecutive spaces';
    }

    // Allow letters, spaces, hyphens, apostrophes, and periods
    const nameRegex = /^[\p{L}\p{M}\s'\-\.]+$/u;
    if (!nameRegex.test(trimmed)) {
        return 'Emergency contact name can only contain letters, spaces, hyphens, apostrophes, and periods';
    }

    return null;
}

/**
 * Validates emergency contact phone (optional)
 */
export function validateEmergencyContactPhone(value: string): string | null {
    return validatePhone({ value, label: 'Emergency contact phone', required: false });
}

/**
 * Validates emergency contact relationship
 */
export function validateEmergencyContactRelationship(value: string): string | null {
    const trimmed = value.trim();

    // Optional field
    if (trimmed.length === 0) return null;

    // If user selected "other" but hasn't specified the relationship
    if (trimmed === 'other') {
        return 'Please specify the relationship';
    }

    // Validate custom relationship text
    if (trimmed.length > 0 && trimmed.length < 2) {
        return 'Relationship must be at least 2 characters';
    }

    if (trimmed.length > 50) {
        return 'Relationship must be at most 50 characters';
    }

    return null;
}
