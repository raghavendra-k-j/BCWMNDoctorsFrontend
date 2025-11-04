// src/domain/sms/validation/sms-template-validation.ts

import type { SmsTemplate } from "@/domain/sms/models/sms-template";

export interface SmsTemplateErrors {
  useCase?: string;
  status?: string;
  message?: string;
}

/**
 * Validate a single field of the SMS template form.
 */
export function validateSmsTemplateField(
  name: keyof SmsTemplate,
  value: any
): string {
  switch (name) {
    case "useCase":
      return !value ? "Use case is required" : "";
    case "status":
      return !value ? "Status is required" : "";
    case "message":
      if (!value?.trim()) return "Message is required";
      if (value.trim().length < 3)
        return "Message must be at least 3 characters";
      return "";
    default:
      return "";
  }
}

/**
 * Validate the full SMS template form.
 */
export function validateSmsTemplateForm(
  data: Partial<SmsTemplate>
): SmsTemplateErrors {
  return {
    useCase: validateSmsTemplateField("useCase", data.useCase),
    status: validateSmsTemplateField("status", data.status),
    message: validateSmsTemplateField("message", data.message),
  };
}

/**
 * Helper: returns `true` if there are no validation errors.
 */
export function isSmsTemplateFormValid(errors: SmsTemplateErrors): boolean {
  return !Object.values(errors).some((e) => e);
}
