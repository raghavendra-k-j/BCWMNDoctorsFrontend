import type { WhatsappTemplate } from "../models/whatsapp-message";

// ✅ Static dropdown lists
export const WhatsappUseCases = [
  { value: "appointment_reminder", label: "Appointment Reminder" },
  { value: "follow_up", label: "Follow Up" },
  { value: "payment_reminder", label: "Payment Reminder" },
  { value: "thank_you", label: "Thank You Message" },
  { value: "feedback_request", label: "Feedback Request" },
  { value: "event_invite", label: "Event Invitation" },
  { value: "birthday_wish", label: "Birthday Wish" },
  { value: "daily_verse", label: "Daily Verse" },
  { value: "new_member_welcome", label: "New Member Welcome" },
  { value: "donation_ack", label: "Donation Acknowledgment" },
];

export const WhatsappStatuses = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

// ✅ Mock database with 25 entries
const MOCK_WHATSAPP_TEMPLATES: Record<string, WhatsappTemplate> = {
  "1": {
    id: "1",
    useCase: WhatsappUseCases[0],
    status: WhatsappStatuses[0],
    message: "Don't forget our Appointment is scheduled tomorrow at 9 AM!",
    customVariables: "{{name}}, {{date}}",
    updatedAt: "2025-10-12",
  },
  "2": {
    id: "2",
    useCase: WhatsappUseCases[3],
    status: WhatsappStatuses[1],
    message: "Thank you for Registering with us!",
    customVariables: "{{member_name}}",
    updatedAt: "2025-10-14",
  },
  "3": {
    id: "3",
    useCase: WhatsappUseCases[1],
    status: WhatsappStatuses[0],
    message: "Hi {{name}}, your next follow-up is due next week.",
    customVariables: "{{name}}",
    updatedAt: "2025-10-15",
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
    const id = String(Math.floor(Math.random() * 10000));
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
