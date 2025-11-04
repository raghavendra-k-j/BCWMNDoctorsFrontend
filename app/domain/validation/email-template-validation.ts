// src/domain/email/validation/email-template-validation.ts

import type { EmailTemplate } from "@/domain/email/models/model";

export interface EmailTemplateErrors {
  useCase?: string;
  status?: string;
  subject?: string;
  body?: string;
}

/**
 * Validate a single field in an email template form.
 */
export function validateEmailTemplateField(
  name: keyof EmailTemplate,
  value: any
): string {
  switch (name) {
    case "useCase":
      return !value ? "Use case is required" : "";
    case "status":
      return !value ? "Status is required" : "";
    case "subject":
      if (!value?.trim()) return "Subject is required";
      if (value.trim().length < 5)
        return "Subject must be at least 5 characters";
      return "";
    case "body":
      if (!value?.trim()) return "Body is required";
      if (value.trim().length < 10)
        return "Body must be at least 10 characters";
      return "";
    default:
      return "";
  }
}

/**
 * Validate the entire email template form and return errors.
 */
export function validateEmailTemplateForm(
  data: Partial<EmailTemplate>
): EmailTemplateErrors {
  return {
    useCase: validateEmailTemplateField("useCase", data.useCase),
    status: validateEmailTemplateField("status", data.status),
    subject: validateEmailTemplateField("subject", data.subject),
    body: validateEmailTemplateField("body", data.body),
  };
}

/**
 * Utility: Check if a form is valid (no validation errors).
 */
export function isEmailTemplateFormValid(errors: EmailTemplateErrors): boolean {
  return !Object.values(errors).some(Boolean);
}
