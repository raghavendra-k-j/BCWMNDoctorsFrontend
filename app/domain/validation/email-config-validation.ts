import { validateEmail } from "./email-validation";
import { validatePassword } from "./password-validation";
import type { EmailConfig } from "@/domain/email-config-setting/models/email-config-model";

export function validateEmailConfig(config: EmailConfig): Partial<Record<keyof EmailConfig, string>> {
  const errors: Partial<Record<keyof EmailConfig, string>> = {};

  if (!config.host?.trim()) {
    errors.host = "SMTP Host is required.";
  }

  if (!config.port || isNaN(Number(config.port))) {
    errors.port = "Valid port is required.";
  }

  const emailError = validateEmail({ value: config.email, label: "Email" });
  if (emailError) {
    errors.email = emailError;
  }

  if (!config.username?.trim()) {
    errors.username = "Username is required.";
  }

  const passwordError = validatePassword({
    value: config.password,
    label: "Password",
    minLength: 8,
    requireNumber: true,
    requireLetter: true,
    requireSpecial: false // change to true if you want to enforce special chars
  });

  if (passwordError) {
    errors.password = passwordError;
  }

  return errors;
}
