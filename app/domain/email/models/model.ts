// domain/email/models/email-template.ts
export interface EmailTemplate {
  id?: string | number; // Support both string (mock) and number (backend)
  useCase: { label: string; value: string };
  status: { label: string; value: string };
  subject: string;
  body: string; // HTML or plain text
  placeholders?: string; // comma-separated like "{{name}}, {{date}}"
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
}
