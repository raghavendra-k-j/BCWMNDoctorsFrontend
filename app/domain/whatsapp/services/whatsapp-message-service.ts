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
    message: "Don't forget our Sunday service tomorrow at 9 AM!",
    customVariables: "{{name}}, {{date}}",
    updatedAt: "2025-10-12",
  },
  "2": {
    id: "2",
    useCase: WhatsappUseCases[3],
    status: WhatsappStatuses[1],
    message: "Thank you for attending our midweek prayer!",
    customVariables: "{{member_name}}",
    updatedAt: "2025-10-14",
  },
  "3": {
    id: "3",
    useCase: WhatsappUseCases[1],
    status: WhatsappStatuses[0],
    message: "Hi {{name}}, just checking in to see how your week is going!",
    customVariables: "{{name}}",
    updatedAt: "2025-10-15",
  },
  "4": {
    id: "4",
    useCase: WhatsappUseCases[2],
    status: WhatsappStatuses[0],
    message: "Dear {{name}}, please remember your payment due on {{date}}.",
    customVariables: "{{name}}, {{date}}",
    updatedAt: "2025-09-30",
  },
  "5": {
    id: "5",
    useCase: WhatsappUseCases[4],
    status: WhatsappStatuses[0],
    message: "We’d love your feedback on last Sunday’s session. Please reply with your thoughts!",
    customVariables: "{{session_name}}",
    updatedAt: "2025-09-29",
  },
  "6": {
    id: "6",
    useCase: WhatsappUseCases[5],
    status: WhatsappStatuses[1],
    message: "Join us for the upcoming Youth Worship Night this Friday at 7 PM!",
    customVariables: "{{event_name}}, {{date}}",
    updatedAt: "2025-10-01",
  },
  "7": {
    id: "7",
    useCase: WhatsappUseCases[6],
    status: WhatsappStatuses[0],
    message: "Happy Birthday {{name}}! May your day be filled with blessings and joy!",
    customVariables: "{{name}}",
    updatedAt: "2025-10-02",
  },
  "8": {
    id: "8",
    useCase: WhatsappUseCases[7],
    status: WhatsappStatuses[0],
    message: "Today's verse: {{verse_text}} ({{verse_reference}})",
    customVariables: "{{verse_text}}, {{verse_reference}}",
    updatedAt: "2025-10-03",
  },
  "9": {
    id: "9",
    useCase: WhatsappUseCases[8],
    status: WhatsappStatuses[0],
    message: "Welcome to our church family, {{name}}! We’re glad to have you with us.",
    customVariables: "{{name}}",
    updatedAt: "2025-10-04",
  },
  "10": {
    id: "10",
    useCase: WhatsappUseCases[9],
    status: WhatsappStatuses[1],
    message: "Thank you, {{name}}, for your generous donation of ₹{{amount}}.",
    customVariables: "{{name}}, {{amount}}",
    updatedAt: "2025-10-05",
  },
  "11": {
    id: "11",
    useCase: WhatsappUseCases[0],
    status: WhatsappStatuses[0],
    message: "Reminder: Your Bible study session is tomorrow at {{time}}.",
    customVariables: "{{time}}",
    updatedAt: "2025-10-06",
  },
  "12": {
    id: "12",
    useCase: WhatsappUseCases[1],
    status: WhatsappStatuses[0],
    message: "Hello {{name}}, we missed you at the last meeting. Hope to see you soon!",
    customVariables: "{{name}}",
    updatedAt: "2025-10-06",
  },
  "13": {
    id: "13",
    useCase: WhatsappUseCases[2],
    status: WhatsappStatuses[1],
    message: "Please complete your monthly tithe by {{date}}. Thank you!",
    customVariables: "{{date}}",
    updatedAt: "2025-09-20",
  },
  "14": {
    id: "14",
    useCase: WhatsappUseCases[5],
    status: WhatsappStatuses[0],
    message: "Special invitation: Family picnic on {{date}} at {{location}}.",
    customVariables: "{{date}}, {{location}}",
    updatedAt: "2025-09-21",
  },
  "15": {
    id: "15",
    useCase: WhatsappUseCases[7],
    status: WhatsappStatuses[0],
    message: "Morning inspiration: {{verse_text}} — {{verse_reference}}",
    customVariables: "{{verse_text}}, {{verse_reference}}",
    updatedAt: "2025-09-22",
  },
  "16": {
    id: "16",
    useCase: WhatsappUseCases[3],
    status: WhatsappStatuses[0],
    message: "Thank you, {{name}}, for being part of our outreach program!",
    customVariables: "{{name}}",
    updatedAt: "2025-09-23",
  },
  "17": {
    id: "17",
    useCase: WhatsappUseCases[4],
    status: WhatsappStatuses[1],
    message: "We’d appreciate your feedback on our Youth Retreat 2025.",
    customVariables: "{{event_name}}",
    updatedAt: "2025-09-24",
  },
  "18": {
    id: "18",
    useCase: WhatsappUseCases[8],
    status: WhatsappStatuses[0],
    message: "Welcome aboard, {{name}}! Don’t miss our orientation meeting on {{date}}.",
    customVariables: "{{name}}, {{date}}",
    updatedAt: "2025-09-25",
  },
  "19": {
    id: "19",
    useCase: WhatsappUseCases[9],
    status: WhatsappStatuses[0],
    message: "Your contribution helps us continue our mission. Thank you, {{name}}!",
    customVariables: "{{name}}",
    updatedAt: "2025-09-26",
  },
  "20": {
    id: "20",
    useCase: WhatsappUseCases[0],
    status: WhatsappStatuses[0],
    message: "Gentle reminder: Session on {{topic}} starts at {{time}}.",
    customVariables: "{{topic}}, {{time}}",
    updatedAt: "2025-09-27",
  },
  "21": {
    id: "21",
    useCase: WhatsappUseCases[7],
    status: WhatsappStatuses[0],
    message: "Today’s devotion: {{verse_text}} — reflect and be blessed.",
    customVariables: "{{verse_text}}",
    updatedAt: "2025-10-07",
  },
  "22": {
    id: "22",
    useCase: WhatsappUseCases[3],
    status: WhatsappStatuses[1],
    message: "Thanks, {{name}}, for helping organize last week's fellowship!",
    customVariables: "{{name}}",
    updatedAt: "2025-10-08",
  },
  "23": {
    id: "23",
    useCase: WhatsappUseCases[5],
    status: WhatsappStatuses[0],
    message: "Invitation: Men’s fellowship this Saturday at {{time}}.",
    customVariables: "{{time}}",
    updatedAt: "2025-10-09",
  },
  "24": {
    id: "24",
    useCase: WhatsappUseCases[6],
    status: WhatsappStatuses[1],
    message: "Wishing {{name}} a blessed birthday filled with joy and peace!",
    customVariables: "{{name}}",
    updatedAt: "2025-10-10",
  },
  "25": {
    id: "25",
    useCase: WhatsappUseCases[8],
    status: WhatsappStatuses[0],
    message: "Welcome, {{name}}! Your journey with our church family begins now.",
    customVariables: "{{name}}",
    updatedAt: "2025-10-11",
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
