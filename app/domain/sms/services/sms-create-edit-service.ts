// domain/sms/services/sms-create-edit-service.ts
import type { SmsTemplate } from "../models/sms-model";

const MOCK_SMS_TEMPLATES: Record<string, SmsTemplate> = {
  "1": {
    id: "1",
    useCase: "appointment_reminder",
    status: "active",
    message: "Reminder: Your appointment is scheduled for tomorrow at 10 AM.",
    variables: "{{name}}, {{date}}",
  },
  "2": {
    id: "2",
    useCase: "payment_confirmation",
    status: "inactive",
    message: "Thank you for joining our event. We hope to see you again!",
    variables: "{{user_name}}",
  },
};

// ✅ New helper
export async function checkUseCaseExists(useCase: string): Promise<boolean> {
  await new Promise((res) => setTimeout(res, 200)); // simulate API delay
  return Object.values(MOCK_SMS_TEMPLATES).some(
    (t) => t.useCase.toLowerCase() === useCase.toLowerCase()
  );
}

export async function createSmsTemplate(data: SmsTemplate) {
  await new Promise((res) => setTimeout(res, 300));
  const id = String(Math.floor(Math.random() * 1000));
  MOCK_SMS_TEMPLATES[id] = { ...data, id };
  return MOCK_SMS_TEMPLATES[id];
}

export async function updateSmsTemplate(id: string, data: SmsTemplate) {
  await new Promise((res) => setTimeout(res, 300));
  MOCK_SMS_TEMPLATES[id] = { ...data, id };
  return MOCK_SMS_TEMPLATES[id];
}

export async function getSmsTemplate(id: string): Promise<SmsTemplate> {
  await new Promise((res) => setTimeout(res, 300));
  const template = MOCK_SMS_TEMPLATES[id];
  if (!template) throw new Error(`SMS template with id ${id} not found`);
  return template;
}
