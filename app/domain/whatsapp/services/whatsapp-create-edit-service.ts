// domain/whatsapp/services/whatsapp-create-edit-service.ts
import type { WhatsappTemplate } from "../models/whatsapp-model";

const API_BASE = "/api/whatsapp-templates";

// ✅ Mock data for testing autoload
const MOCK_TEMPLATES: Record<string, WhatsappTemplate> = {
  "1": {
    id: "1",
    useCase: "appointment_reminder",
    status: "active",
    message: "Don't forget our Sunday service tomorrow at 9 AM!",
    customVariables: "{{name}}, {{date}}",
  },
  "2": {
    id: "2",
    useCase: "thank_you",
    status: "inactive",
    message: "Thank you for attending our midweek prayer!",
    customVariables: "{{member_name}}",
  },
};

export async function createWhatsappTemplate(data: WhatsappTemplate) {
  await new Promise((res) => setTimeout(res, 300));
  return { ...data, id: String(Math.floor(Math.random() * 1000)) };
}

export async function updateWhatsappTemplate(id: string, data: WhatsappTemplate) {
  await new Promise((res) => setTimeout(res, 300));
  MOCK_TEMPLATES[id] = { ...data, id };
  return MOCK_TEMPLATES[id];
}

export async function getWhatsappTemplate(id: string): Promise<WhatsappTemplate> {
  await new Promise((res) => setTimeout(res, 300));

  const template = MOCK_TEMPLATES[id];
  if (!template) throw new Error(`Template with id ${id} not found`);

  return template;
}
