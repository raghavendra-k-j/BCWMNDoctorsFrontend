import type { SmsTemplate } from "../models/sms-template";

// ✅ Mock database
const MOCK_SMS_TEMPLATES: Record<string, SmsTemplate> = {
  "1": {
    id: "1",
    useCase: { value: "appointment_reminder", label: "Appointment Reminder" },
    status: { value: "active", label: "Active" },
    message: "Reminder: Your appointment with {{doctor_name}} is scheduled for {{date}} at {{time}}.",
    variables: "{{doctor_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-10",
  },
  "2": {
    id: "2",
    useCase: { value: "payment_confirmation", label: "Payment Confirmation" },
    status: { value: "inactive", label: "Inactive" },
    message: "Hi {{user_name}}, we’ve received your payment of {{amount}} successfully.",
    variables: "{{user_name}}, {{amount}}",
    updatedAt: "2025-10-14",
  },
  "3": {
    id: "3",
    useCase: { value: "user_signup", label: "User Signup" },
    status: { value: "active", label: "Active" },
    message: "Welcome to our service, {{user_name}}! Your account has been created.",
    variables: "{{user_name}}",
    updatedAt: "2025-10-15",
  },
  
};

// ✅ Static lists inside service
export const SmsUseCases = [
  { value: "appointment_reminder", label: "Appointment Reminder" },
  { value: "payment_confirmation", label: "Payment Confirmation" },
  { value: "welcome_message", label: "Welcome Message" },
  { value: "custom", label: "Custom" },
];

export const SmsStatuses = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export class SmsTemplateService {
  async fetchTemplates(): Promise<SmsTemplate[]> {
    await new Promise((res) => setTimeout(res, 400));
    return Object.values(MOCK_SMS_TEMPLATES);
  }

  async getSmsTemplate(id: string): Promise<SmsTemplate> {
    await new Promise((res) => setTimeout(res, 300));
    const template = MOCK_SMS_TEMPLATES[id];
    if (!template) throw new Error(`SMS template with id ${id} not found`);
    return template;
  }

  async createSmsTemplate(data: SmsTemplate) {
    await new Promise((res) => setTimeout(res, 300));
    const id = String(Math.floor(Math.random() * 1000));
    MOCK_SMS_TEMPLATES[id] = { ...data, id };
    return MOCK_SMS_TEMPLATES[id];
  }

  async updateSmsTemplate(id: string, data: SmsTemplate) {
    await new Promise((res) => setTimeout(res, 300));
    MOCK_SMS_TEMPLATES[id] = { ...data, id };
    return MOCK_SMS_TEMPLATES[id];
  }

  async checkUseCaseExists(useCase: string): Promise<boolean> {
    await new Promise((res) => setTimeout(res, 200));
    return Object.values(MOCK_SMS_TEMPLATES).some(
      (t) => t.useCase.value.toLowerCase() === useCase.toLowerCase()
    );
  }

  async fetchUseCases() {
    await new Promise((res) => setTimeout(res, 200));
    return SmsUseCases;
  }

  async fetchStatuses() {
    await new Promise((res) => setTimeout(res, 200));
    return SmsStatuses;
  }
}
