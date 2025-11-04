// src/domain/common/validation/password-validation.ts
export function validatePassword({
  value,
  label = "Password",
  required = true,
  minLength = 8,
  maxLength = 128,
  requireNumber = true,
  requireLetter = true,
  requireSpecial = false,
  requiredError = "{label} is required",
  minLengthError = "{label} must be at least {minLength} characters",
  maxLengthError = "{label} must be at most {maxLength} characters",
  numberError = "{label} must contain at least one number",
  letterError = "{label} must contain at least one letter",
  specialError = "{label} must contain at least one special character"
}: {
  value: string;
  label?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  requireNumber?: boolean;
  requireLetter?: boolean;
  requireSpecial?: boolean;
  requiredError?: string;
  minLengthError?: string;
  maxLengthError?: string;
  numberError?: string;
  letterError?: string;
  specialError?: string;
}): string | null {
  const trimmed = value.trim();

  if (required && !trimmed) {
    return requiredError.replace("{label}", label);
  }

  if (trimmed) {
    if (trimmed.length < minLength) {
      return minLengthError
        .replace("{label}", label)
        .replace("{minLength}", minLength.toString());
    }

    if (trimmed.length > maxLength) {
      return maxLengthError
        .replace("{label}", label)
        .replace("{maxLength}", maxLength.toString());
    }

    if (requireLetter && !/[A-Za-z]/.test(trimmed)) {
      return letterError.replace("{label}", label);
    }

    if (requireNumber && !/[0-9]/.test(trimmed)) {
      return numberError.replace("{label}", label);
    }

    if (requireSpecial && !/[!@#$%^&*(),.?":{}|<>]/.test(trimmed)) {
      return specialError.replace("{label}", label);
    }
  }

  return null;
}
