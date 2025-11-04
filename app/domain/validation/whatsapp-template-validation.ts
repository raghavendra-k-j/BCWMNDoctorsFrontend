// src/domain/whatsapp/validation/whatsapp-template-validation.ts

import type { WhatsappTemplate } from "@/domain/whatsapp/models/whatsapp-message";

export interface WhatsappTemplateErrors {
  useCase?: string;
  status?: string;
  message?: string;
}

/**
 * Validate a single WhatsApp template field.
 */
export function validateWhatsappTemplateField(
  name: keyof WhatsappTemplate,
  value: any
): string {
  switch (name) {
    case "useCase":
      return !value ? "Use case is required" : "";
    case "status":
      return !value ? "Status is required" : "";
    case "message":
      if (!value?.trim()) return "Message is required";
      if (value.trim().length < 5)
        return "Message must be at least 5 characters";
      return "";
    default:
      return "";
  }
}

/**
 * Validate the full WhatsApp template form.
 */
export function validateWhatsappTemplateForm(
  data: Partial<WhatsappTemplate>
): WhatsappTemplateErrors {
  return {
    useCase: validateWhatsappTemplateField("useCase", data.useCase),
    status: validateWhatsappTemplateField("status", data.status),
    message: validateWhatsappTemplateField("message", data.message),
  };
}

/**
 * Helper to check if the form has any validation errors.
 */
export function isWhatsappTemplateFormValid(
  errors: WhatsappTemplateErrors
): boolean {
  return !Object.values(errors).some((e) => e);
}
