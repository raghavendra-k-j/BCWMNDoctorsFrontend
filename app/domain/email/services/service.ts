import type { EmailTemplate } from "../models/model";

export const EmailUseCases = [
  { value: "Registration Confirmation – Patient", label: "User Signup" },
  { value: "password_reset", label: "Password Reset" },
  { value: "newsletter", label: "Newsletter" },
];

export const EmailStatuses = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export class EmailTemplateService {
  async fetchTemplates(): Promise<EmailTemplate[]> {
    await new Promise((res) => setTimeout(res, 400)); // simulate API

    return [
      {
        id: 1,
        useCase: EmailUseCases[0],
        subject: "Welcome to Our Platform!",
        body: `<p>Hi {{user_name}},</p><p>Welcome to our platform!</p>`,
        placeholders: ["{{user_name}}"],
        status: EmailStatuses[0],
        updatedAt: "2025-10-14",
        updatedBy: "Admin",
      },
      {
        id: 2,
        useCase: EmailUseCases[1],
        subject: "Appointment Confirmed",
        body: `<p>Hi {{user_name}},</p><p>Your appointment is confirmed for {{date}}.</p>`,
        placeholders: ["{{user_name}}", "{{date}}"],
        status: EmailStatuses[1],
        updatedAt: "2025-10-18",
        updatedBy: "John",
      },
    ];
  }

  async fetchUseCases() {
    await new Promise((res) => setTimeout(res, 200));
    return EmailUseCases;
  }

  async fetchStatuses() {
    await new Promise((res) => setTimeout(res, 200));
    return EmailStatuses;
  }
}