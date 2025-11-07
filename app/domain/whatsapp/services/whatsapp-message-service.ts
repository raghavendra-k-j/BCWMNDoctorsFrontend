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
    message: "Dear {{name}}, your appointment with Dr. {{doctor_name}} is tomorrow at {{time}}.",
    customVariables: "{{name}}, {{doctor_name}}, {{time}}",
    updatedAt: "2025-10-12",
  },
  "2": {
    id: "2",
    useCase: WhatsappUseCases[3],
    status: WhatsappStatuses[1],
    message: "Thank you {{member_name}} for visiting {{hospital_name}}! We appreciate your trust.",
    customVariables: "{{member_name}}, {{hospital_name}}",
    updatedAt: "2025-10-14",
  },
  "3": {
    id: "3",
    useCase: WhatsappUseCases[1],
    status: WhatsappStatuses[0],
    message: "Hi {{name}}, your follow-up with Dr. {{doctor_name}} is scheduled on {{date}}.",
    customVariables: "{{name}}, {{doctor_name}}, {{date}}",
    updatedAt: "2025-10-15",
  },
  "4": {
    id: "4",
    useCase: WhatsappUseCases[2],
    status: WhatsappStatuses[0],
    message: "Dear {{patient_name}}, your hospital bill of {{amount}} is due on {{due_date}}.",
    customVariables: "{{patient_name}}, {{amount}}, {{due_date}}",
    updatedAt: "2025-10-16",
  },
  "5": {
    id: "5",
    useCase: WhatsappUseCases[0],
    status: WhatsappStatuses[0],
    message: "Reminder: Your lab test for {{test_name}} is booked on {{date}} at {{time}}.",
    customVariables: "{{test_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-17",
  },
  "6": {
    id: "6",
    useCase: WhatsappUseCases[4],
    status: WhatsappStatuses[0],
    message: "Hi {{patient_name}}, please share your feedback for your recent visit to {{hospital_name}}.",
    customVariables: "{{patient_name}}, {{hospital_name}}",
    updatedAt: "2025-10-18",
  },
  "7": {
    id: "7",
    useCase: WhatsappUseCases[5],
    status: WhatsappStatuses[0],
    message: "You're invited! Join us for a free health awareness event at {{hospital_name}} on {{date}}.",
    customVariables: "{{hospital_name}}, {{date}}",
    updatedAt: "2025-10-19",
  },
  
  "9": {
    id: "9",
    useCase: WhatsappUseCases[0],
    status: WhatsappStatuses[0],
    message: "Dear {{name}}, please confirm your appointment for {{date}} at {{time}} with Dr. {{doctor_name}}.",
    customVariables: "{{name}}, {{date}}, {{time}}, {{doctor_name}}",
    updatedAt: "2025-10-21",
  },
  "10": {
    id: "10",
    useCase: WhatsappUseCases[4],
    status: WhatsappStatuses[0],
    message: "We’d love to hear from you, {{name}}! Please rate your experience with {{department_name}}.",
    customVariables: "{{name}}, {{department_name}}",
    updatedAt: "2025-10-22",
  },
  "11": {
    id: "11",
    useCase: WhatsappUseCases[2],
    status: WhatsappStatuses[1],
    message: "Hi {{name}}, your payment of {{amount}} for {{service_name}} is still pending. Please pay before {{due_date}}.",
    customVariables: "{{name}}, {{amount}}, {{service_name}}, {{due_date}}",
    updatedAt: "2025-10-23",
  },
  "12": {
    id: "12",
    useCase: WhatsappUseCases[7],
    status: WhatsappStatuses[0],
    message: "🌿 Health Tip: {{tip_message}}. Stay healthy and strong!",
    customVariables: "{{tip_message}}",
    updatedAt: "2025-10-24",
  },
  "13": {
    id: "13",
    useCase: WhatsappUseCases[0],
    status: WhatsappStatuses[0],
    message: "Reminder: Your vaccination for {{vaccine_name}} is on {{date}} at {{time}}.",
    customVariables: "{{vaccine_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-25",
  },
  "14": {
    id: "14",
    useCase: WhatsappUseCases[9],
    status: WhatsappStatuses[0],
    message: "Thank you {{donor_name}} for your kind donation of {{amount}}. Your support helps many patients.",
    customVariables: "{{donor_name}}, {{amount}}",
    updatedAt: "2025-10-26",
  },
  "15": {
    id: "15",
    useCase: WhatsappUseCases[8],
    status: WhatsappStatuses[0],
    message: "Welcome {{member_name}} to {{hospital_name}}! We’re happy to have you on board.",
    customVariables: "{{member_name}}, {{hospital_name}}",
    updatedAt: "2025-10-27",
  },
  "16": {
    id: "16",
    useCase: WhatsappUseCases[1],
    status: WhatsappStatuses[0],
    message: "Your follow-up appointment for {{treatment_name}} is on {{date}} at {{time}}.",
    customVariables: "{{treatment_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-27",
  },
  "17": {
    id: "17",
    useCase: WhatsappUseCases[3],
    status: WhatsappStatuses[0],
    message: "Thank you {{patient_name}} for trusting {{hospital_name}}. Wishing you a speedy recovery!",
    customVariables: "{{patient_name}}, {{hospital_name}}",
    updatedAt: "2025-10-28",
  },
  "18": {
    id: "18",
    useCase: WhatsappUseCases[5],
    status: WhatsappStatuses[0],
    message: "Join us for our free Blood Donation Camp at {{hospital_name}} on {{date}}. Call {{contact_number}} to register.",
    customVariables: "{{hospital_name}}, {{date}}, {{contact_number}}",
    updatedAt: "2025-10-29",
  },
  "19": {
    id: "19",
    useCase: WhatsappUseCases[0],
    status: WhatsappStatuses[0],
    message: "Your physiotherapy session with {{therapist_name}} is booked for {{date}} at {{time}}.",
    customVariables: "{{therapist_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-29",
  },
  "20": {
    id: "20",
    useCase: WhatsappUseCases[1],
    status: WhatsappStatuses[0],
    message: "Reminder: Please take your prescribed medicines as directed by Dr. {{doctor_name}}.",
    customVariables: "{{doctor_name}}",
    updatedAt: "2025-10-30",
  },
  "21": {
    id: "21",
    useCase: WhatsappUseCases[2],
    status: WhatsappStatuses[0],
    message: "Hi {{patient_name}}, your payment of {{amount}} was successfully received. Thank you!",
    customVariables: "{{patient_name}}, {{amount}}",
    updatedAt: "2025-10-31",
  },
  "22": {
    id: "22",
    useCase: WhatsappUseCases[0],
    status: WhatsappStatuses[0],
    message: "Dear {{patient_name}}, your discharge summary is now available on your portal.",
    customVariables: "{{patient_name}}",
    updatedAt: "2025-11-01",
  },
  "23": {
    id: "23",
    useCase: WhatsappUseCases[4],
    status: WhatsappStatuses[0],
    message: "Please rate your experience after your surgery at {{hospital_name}}. Your opinion helps us improve!",
    customVariables: "{{hospital_name}}",
    updatedAt: "2025-11-02",
  },
  
  "25": {
    id: "25",
    useCase: WhatsappUseCases[0],
    status: WhatsappStatuses[0],
    message: "Hello {{patient_name}}, your online consultation with Dr. {{doctor_name}} starts at {{time}} today.",
    customVariables: "{{patient_name}}, {{doctor_name}}, {{time}}",
    updatedAt: "2025-11-03",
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
