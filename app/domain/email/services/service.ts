import type { EmailTemplate } from "../models/model";

// ✅ Mock "database"
const MOCK_EMAIL_TEMPLATES: Record<string, EmailTemplate> = {
  "1": {
    id: "1",
    useCase: { value: "user_signup", label: "User Signup" },
    status: { value: "active", label: "Active" },
    subject: "Welcome, {{user_name}}!",
    body: "<p>Hi {{user_name}},</p><p>Welcome to our platform!</p>",
    placeholders: "{{user_name}}",
    updatedAt: "2025-10-14",
    updatedBy: "Admin",
  },
  "2": {
    id: "2",
    useCase: { value: "password_reset", label: "Password Reset" },
    status: { value: "inactive", label: "Inactive" },
    subject: "Reset Your Password",
    body: "<p>Click <a href='{{reset_link}}'>here</a> to reset your password.</p>",
    placeholders: "{{reset_link}}",
    updatedAt: "2025-10-18",
    updatedBy: "John",
  },
  
  "4": {
    id: "4",
    useCase: { value: "appointment_created", label: "Appointment Created" },
    status: { value: "active", label: "Active" },
    subject: "Your Appointment Has Been Scheduled",
    body: "<p>Dear {{user_name}},</p><p>Your appointment is confirmed for {{appointment_date}}.</p>",
    placeholders: "{{user_name}}, {{appointment_date}}",
    updatedAt: "2025-10-21",
    updatedBy: "Admin",
  },
  "5": {
    id: "5",
    useCase: { value: "appointment_reminder", label: "Appointment Reminder" },
    status: { value: "active", label: "Active" },
    subject: "Reminder: Upcoming Appointment on {{appointment_date}}",
    body: "<p>Hi {{user_name}},</p><p>This is a reminder for your appointment on {{appointment_date}}.</p>",
    placeholders: "{{user_name}}, {{appointment_date}}",
    updatedAt: "2025-10-21",
    updatedBy: "Admin",
  },
  "6": {
    id: "6",
    useCase: { value: "payment_successful", label: "Payment Successful" },
    status: { value: "active", label: "Active" },
    subject: "Payment Received - Thank You!",
    body: "<p>Hi {{user_name}},</p><p>We’ve received your payment of {{amount}} successfully.</p>",
    placeholders: "{{user_name}}, {{amount}}",
    updatedAt: "2025-10-22",
    updatedBy: "Liam",
  },
  "7": {
    id: "7",
    useCase: { value: "payment_failed", label: "Payment Failed" },
    status: { value: "inactive", label: "Inactive" },
    subject: "Payment Attempt Unsuccessful",
    body: "<p>Hi {{user_name}},</p><p>Your payment of {{amount}} could not be processed.</p>",
    placeholders: "{{user_name}}, {{amount}}",
    updatedAt: "2025-10-22",
    updatedBy: "Liam",
  },
  
};

// ✅ Static lists inside service
export const EmailUseCases = [
  { value: "user_signup", label: "User Signup" },
  { value: "password_reset", label: "Password Reset" },
  { value: "newsletter", label: "Newsletter" },
  { value: "custom", label: "Custom" },
];

export const EmailStatuses = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "archived", label: "Archived" },
];

export class EmailTemplateService {
  async fetchTemplates(): Promise<EmailTemplate[]> {
    await new Promise((res) => setTimeout(res, 400));
    return Object.values(MOCK_EMAIL_TEMPLATES);
  }

  async getEmailTemplate(id: string): Promise<EmailTemplate> {
    await new Promise((res) => setTimeout(res, 300));
    const template = MOCK_EMAIL_TEMPLATES[id];
    if (!template) throw new Error(`Email template with id ${id} not found`);
    return template;
  }

  async createEmailTemplate(data: EmailTemplate) {
    await new Promise((res) => setTimeout(res, 300));
    const id = String(Math.floor(Math.random() * 1000));
    MOCK_EMAIL_TEMPLATES[id] = { ...data, id, createdAt: new Date().toISOString() };
    return MOCK_EMAIL_TEMPLATES[id];
  }

  async updateEmailTemplate(id: string, data: EmailTemplate) {
    await new Promise((res) => setTimeout(res, 300));
    MOCK_EMAIL_TEMPLATES[id] = { ...data, id, updatedAt: new Date().toISOString() };
    return MOCK_EMAIL_TEMPLATES[id];
  }

  async deleteEmailTemplate(id: string) {
    await new Promise((res) => setTimeout(res, 200));
    delete MOCK_EMAIL_TEMPLATES[id];
    return { success: true };
  }

  async checkUseCaseExists(useCase: string): Promise<boolean> {
    await new Promise((res) => setTimeout(res, 200));
    return Object.values(MOCK_EMAIL_TEMPLATES).some(
      (t) => t.useCase.value.toLowerCase() === useCase.toLowerCase()
    );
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
