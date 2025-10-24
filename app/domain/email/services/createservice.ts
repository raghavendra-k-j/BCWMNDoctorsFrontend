// domain/email/services/email-template-service.ts
import type { EmailTemplate } from "@/domain/email/models/createmodel";

const API_BASE = "/api/email-templates";

/**
 * Local mock store for dev/testing. Replace with real fetch calls later.
 */
const MOCK_EMAIL_TEMPLATES: Record<string, EmailTemplate & { id: string }> = {
  "1": {
    id: "1",
    subject: "Welcome note, {{name}}",
    body: "<p>Hi {{name}},</p><p>Thanks for joining us. Service starts at 9:00 AM.</p>",
    useCase: "registration_confirmation_patient",
    status: "active",
    customVariables: "{{name}}, {{service_time}}",
  },
  "2": {
    id: "2",
    subject: "Password Reset Request",
    body: "<p>Click <a href='{{reset_link}}'>here</a> to reset your password.</p>",
    useCase: "first_time_otp_auth_patient",
    status: "inactive",
    customVariables: "{{reset_link}}",
  },
};

export const EmailTemplateService = {
  // Mocked getById for auto-fill on Edit
  async getById(id: string): Promise<EmailTemplate & { id?: string }> {
    // simulate delay
    await new Promise((r) => setTimeout(r, 250));
    const t = MOCK_EMAIL_TEMPLATES[id];
    if (!t) throw new Error(`Email template with id ${id} not found`);
    return { ...t };
  },

  // Mocked update
  async update(id: string, template: EmailTemplate) {
    await new Promise((r) => setTimeout(r, 250));
    MOCK_EMAIL_TEMPLATES[id] = { ...(template as any), id };
    return MOCK_EMAIL_TEMPLATES[id];
  },

  // Optional mocks for other calls
  async create(template: EmailTemplate) {
    await new Promise((r) => setTimeout(r, 250));
    const id = String(Math.floor(Math.random() * 10000));
    MOCK_EMAIL_TEMPLATES[id] = { ...(template as any), id };
    return MOCK_EMAIL_TEMPLATES[id];
  },

  async list() {
    await new Promise((r) => setTimeout(r, 200));
    return Object.values(MOCK_EMAIL_TEMPLATES);
  },

  async delete(id: string) {
    await new Promise((r) => setTimeout(r, 200));
    delete MOCK_EMAIL_TEMPLATES[id];
    return { success: true };
  },
};
