import { values } from "mobx";
import { NEW_PATIENT_HOSPITAL_ID_MIN_LENGTH, NEW_PATIENT_HOSPITAL_ID_MAX_LENGTH, NEW_PATIENT_ADDRESS_MIN_LENGTH, NEW_PATIENT_ADDRESS_MAX_LENGTH, } from "../common/const/new-patient";
import { NAME_PART_MIN_LENGTH, NAME_PART_MAX_LENGTH } from "../common/const/common-entity-const";
import { MOBILE_IND_FIXED_LENGTH } from "../common/const/common-entity-const";
import { EMAIL_MIN_LENGTH, EMAIL_MAX_LENGTH } from "../common/const/common-entity-const";
// import { NEW_PATIENT_STATE_MIN_LENGTH, NEW_PATIENT_STATE_MAX_LENGTH } from "../common/const/new-patient";
// import { NEW_PATIENT_COUNTRY_MIN_LENGTH, NEW_PATIENT_COUNTRY_MAX_LENGTH } from "../common/const/new-patient";
// import { NEW_PATIENT_CITY_MIN_LENGTH, NEW_PATIENT_CITY_MAX_LENGTH } from "../common/const/new-patient";


export function validateNewPatientHospitalId(value: string, setValue: (val: string) => void) {
  // Remove all non-numeric characters immediately
  const sanitizedValue = value.replace(/[^0-9]/g, '');
  // Update the input field with sanitized value
  setValue(sanitizedValue);
  if (!sanitizedValue) {
    return "Hospital ID is required";
  }
  const numericValue = Number(sanitizedValue);
  if (numericValue <= 0) {
    return "Hospital ID must be greater than zero";
  }
  return true;
}

export function ValidateNewPatientFullName(value: string): string | null {
  const trimmed = value?.trim() ?? "";

  // Required check
  if (trimmed.length === 0) {
    return "Full name is required";
  }

  // Only alphabets and spaces allowed
  const nameRegex = /^[A-Za-z\s]+$/;
  if (!nameRegex.test(trimmed)) {
    return "Full name can only contain alphabets and spaces";
  }

  // Minimum length check (must be more than 5 characters)
  if (trimmed.length < NAME_PART_MIN_LENGTH) {
    return "Please enter more than 5 characters";
  }

  // Max length check
  if (trimmed.length > NAME_PART_MAX_LENGTH) {
    return `Full name must be at most ${NAME_PART_MAX_LENGTH} characters long`;
  }

  return null;
}

export function ValidateNewPatientMobileNumber(value: string) {
  if (!value || value.trim() === "") {
    return "Mobile number is required";
  }
  const trimmed = value.trim();
  const numberRegex = /^[0-9]+$/;
  if (!numberRegex.test(trimmed)) {
    return "Mobile number should contain only digits (0–9)";
  }
  if (trimmed.length !== MOBILE_IND_FIXED_LENGTH) {
    return `Mobile number must be exactly ${MOBILE_IND_FIXED_LENGTH} digits`;
  }
  return true;
}


export function ValidateNewPatientWhatsappMobileNumber(value: string) {
  if (!value || value.trim() === "") {
    return "Whatsapp Mobile number is required";
  }
  const trimmed = value.trim();
  const numberRegex = /^[0-9]+$/;
  if (!numberRegex.test(trimmed)) {
    return "Mobile number should contain only digits (0–9)";
  }
  if (trimmed.length !== MOBILE_IND_FIXED_LENGTH) {
    return `Mobile number must be exactly ${MOBILE_IND_FIXED_LENGTH} digits`;
  }
  return true;
}

export function EmailValid(value: string): string | null {
  if (!value || value.trim() === "") {
    return "Email address is required";
  }
  const trimmed = value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (trimmed.length < EMAIL_MIN_LENGTH) {
    return `Please enter more than ${EMAIL_MIN_LENGTH} characters`;
  }
  if (trimmed.length > EMAIL_MAX_LENGTH) {
    return `Email address must be at most ${EMAIL_MAX_LENGTH} characters long`;
  }
  if (!emailRegex.test(trimmed)) {
    return "Please enter a valid email address";
  }
  return null; 
}

export function AddressValid(value: string): string | null {
  if (!value || value.trim() === "") {
    return "Address is required";
  }
  const trimmed = value.trim();
  const addressRegex = /^[A-Za-z\s]+$/;
  if (!addressRegex.test(trimmed)) {
    return "Address name must contain only alphabets";
  }
  if (trimmed.length < NEW_PATIENT_ADDRESS_MIN_LENGTH) {
    return `Please enter more than ${NEW_PATIENT_ADDRESS_MIN_LENGTH} characters`;
  }
  if (trimmed.length > NEW_PATIENT_ADDRESS_MAX_LENGTH) {
    return `Address name must be at most ${NEW_PATIENT_ADDRESS_MAX_LENGTH} characters long`;
  }
  return null; 
}

export function CityValid(value: string): string | null {
  if (!value || value.trim() === "") {
    return "City is required";
  }
  const trimmed = value.trim();
  const cityRegex = /^[A-Za-z\s]+$/;
  if (!cityRegex.test(trimmed)) {
    return "City name must contain only alphabets";
  }
  if (trimmed.length < NAME_PART_MIN_LENGTH) {
    return `Please enter more than ${NAME_PART_MIN_LENGTH} characters`;
  }
  if (trimmed.length > NAME_PART_MAX_LENGTH) {
    return `City name must be at most ${NAME_PART_MAX_LENGTH} characters long`;
  }
  return null; 
}

export function StateValid(value: string): string | null {
  if (!value || value.trim() === "") {
    return "State is required";
  }
  const trimmed = value.trim();
  const stateRegex = /^[A-Za-z\s]+$/;
  if (!stateRegex.test(trimmed)) {
    return "State name must contain only alphabets";
  }

  if (trimmed.length < NAME_PART_MIN_LENGTH) {
    return `Please enter more than ${NAME_PART_MIN_LENGTH} characters`;
  }

  if (trimmed.length > NAME_PART_MAX_LENGTH) {
    return `State name must be at most ${NAME_PART_MAX_LENGTH} characters long`;
  }

  return null; 
}

export function CountryValid(value: string): string | null {
  if (!value || value.trim() === "") {
    return "Country is required";
  }
  const trimmed = value.trim();
  const countryRegex = /^[A-Za-z\s]+$/;
  if (!countryRegex.test(trimmed)) {
    return "Country name must contain only alphabets";
  }

  if (trimmed.length < NAME_PART_MIN_LENGTH) {
    return `Please enter more than ${NAME_PART_MIN_LENGTH} characters`;
  }

  if (trimmed.length > NAME_PART_MAX_LENGTH) {
    return `State name must be at most ${NAME_PART_MAX_LENGTH} characters long`;
  } 

  return null; 
}





 

export function formatTemplate(
  template: string,
  replacements: { [k: string]: string | number }
) {
  return Object.keys(replacements).reduce((s, key) => {
    const re = new RegExp(`\\{${key}\\}`, "g");
    return s.replace(re, String(replacements[key]));
  }, template);
}


export function validateTextField({
  value,
  label,
  required = true,
  minLength,
  maxLength,
  requiredError = "{label} is required",
  minLengthError = "{label} must be at least {minLength} characters",
  maxLengthError = "{label} must be at most {maxLength} characters",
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
  const trimmed = value?.trim() ?? "";

  if (required && trimmed.length === 0)
    return formatTemplate(requiredError, { label });
  if (!required && trimmed.length === 0) return null;

  if (minLength && trimmed.length < minLength)
    return formatTemplate(minLengthError, { label, minLength });
  if (maxLength && trimmed.length > maxLength)
    return formatTemplate(maxLengthError, { label, maxLength });

  return null;
}


export const validateHospitalID = (value: string) =>
  validateTextField({
    value,
    label: "Hospital ID",
    minLength: NEW_PATIENT_HOSPITAL_ID_MIN_LENGTH,
    maxLength: NEW_PATIENT_HOSPITAL_ID_MAX_LENGTH, 
});

export const validateFullName = (value: string) =>
  validateTextField({
    value,
    label: "Full Name",
    minLength: NAME_PART_MIN_LENGTH,
    maxLength: NAME_PART_MAX_LENGTH,
    minLengthError: "Please enter more than 5 characters",
  });

export const validateMobileNumber = (value: string) =>
  validateTextField({
    value, 
    label: "Mobile Number",
    minLength: MOBILE_IND_FIXED_LENGTH,
});

export const validateWhatsappMobileNumber = (value: string) =>
  validateTextField({
    value, 
    label: "Whatsapp Mobile Number",
    minLength: MOBILE_IND_FIXED_LENGTH,
});

export const validateAddress = (value: string) =>
  validateTextField({
    value, 
    label: "Address",
    minLength: NEW_PATIENT_ADDRESS_MIN_LENGTH,
    maxLength: NEW_PATIENT_ADDRESS_MAX_LENGTH
});

export const EmailValidation = (value: string) =>
  validateTextField({
    value, 
    label: "Email Validation",
    minLength: EMAIL_MIN_LENGTH, 
    maxLength: EMAIL_MAX_LENGTH
});

export const CityValidation = (value: string) =>
  validateTextField({
    value, 
    label: "City Validation",
    minLength: NAME_PART_MIN_LENGTH, 
    maxLength: NAME_PART_MAX_LENGTH
});

export const StateValidation = (value: string) =>
  validateTextField({
    value, 
    label: "State Validation",
    minLength: NAME_PART_MIN_LENGTH, 
    maxLength: NAME_PART_MAX_LENGTH
});

export const CountryValidation = (value: string) =>
  validateTextField({
    value, 
    label: "Country Validation",
    minLength: NAME_PART_MIN_LENGTH, 
    maxLength: NAME_PART_MAX_LENGTH
});


