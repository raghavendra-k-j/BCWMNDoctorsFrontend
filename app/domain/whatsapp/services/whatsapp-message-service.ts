import type { WhatsappTemplate } from "../models/whatsapp-message";
//import { WhatsappUseCases, WhatsappStatuses } from "../models/whatsapp-template";

// ✅ Mock database
// ✅ Static dropdown lists (like SMS)
export const WhatsappUseCases = [
  { value: "appointment_reminder", label: "Appointment Reminder" },
  { value: "follow_up", label: "Follow Up" },
  { value: "payment_reminder", label: "Payment Reminder" },
  { value: "thank_you", label: "Thank You Message" },
  { value: "feedback_request", label: "Feedback Request" },
];

export const WhatsappStatuses = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
const MOCK_WHATSAPP_TEMPLATES: Record<string, WhatsappTemplate> = {
  "1": {
    id: "1",
    useCase: { value: "appointment_reminder", label: "Appointment Reminder" },
    status: { value: "active", label: "Active" },
    message: "Don't forget our Sunday service tomorrow at 9 AM!",
    customVariables: "{{name}}, {{date}}",
    updatedAt: "2025-10-12",
  },
  "2": {
    id: "2",
    useCase: { value: "thank_you", label: "Thank You Message" },
    status: { value: "inactive", label: "Inactive" },
    message: "Thank you for attending our midweek prayer!",
    customVariables: "{{member_name}}",
    updatedAt: "2025-10-14",
  },
};

export class WhatsappTemplateService {
  async fetchTemplates(): Promise<WhatsappTemplate[]> {
    await new Promise((res) => setTimeout(res, 400));
    return Object.values(MOCK_WHATSAPP_TEMPLATES);
  }

  async getWhatsappTemplate(id: string): Promise<WhatsappTemplate> {
    await new Promise((res) => setTimeout(res, 300));
    const template = MOCK_WHATSAPP_TEMPLATES[id];
    if (!template) throw new Error(`WhatsApp template with id ${id} not found`);
    return template;
  }

  async createWhatsappTemplate(data: WhatsappTemplate) {
    await new Promise((res) => setTimeout(res, 300));
    const id = String(Math.floor(Math.random() * 1000));
    MOCK_WHATSAPP_TEMPLATES[id] = { ...data, id };
    return MOCK_WHATSAPP_TEMPLATES[id];
  }

  async updateWhatsappTemplate(id: string, data: WhatsappTemplate) {
    await new Promise((res) => setTimeout(res, 300));
    MOCK_WHATSAPP_TEMPLATES[id] = { ...data, id };
    return MOCK_WHATSAPP_TEMPLATES[id];
  }

  async checkUseCaseExists(useCase: string): Promise<boolean> {
    await new Promise((res) => setTimeout(res, 200));
    return Object.values(MOCK_WHATSAPP_TEMPLATES).some(
      (t) => t.useCase.value.toLowerCase() === useCase.toLowerCase()
    );
  }

  async fetchUseCases() {
    await new Promise((res) => setTimeout(res, 200));
    return WhatsappUseCases;
  }

  async fetchStatuses() {
    await new Promise((res) => setTimeout(res, 200));
    return WhatsappStatuses;
  }
}
