import type { WhatsappMessage } from "../models/whatsapp-message";

// Static lists
export const WhatsappUseCases = [
  { value: "appointment_reminder", label: "Appointment Reminder" },
  { value: "follow_up", label: "Follow Up" },
  { value: "payment_reminder", label: "Payment Reminder" },
  { value: "thank_you", label: "Thank You Message" },
  { value: "feedback_request", label: "Feedback Request" },
];

export const WhatsappStatuses = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export class WhatsappMessageService {
  async fetchMessages(): Promise<WhatsappMessage[]> {
    await new Promise((res) => setTimeout(res, 400)); // simulate API
    return [
      {
        id: 1,
        useCase: WhatsappUseCases[0],
        message: "Don't forget our Sunday service tomorrow at 9 AM!",
        status: WhatsappStatuses[0],
        updatedAt: "2025-10-12",
        updatedBy: "Pastor David",
      },
      {
        id: 2,
        useCase: WhatsappUseCases[3],
        message: "Weekly Verse: 'The Lord is my Shepherd.' - Psalm 23:1",
        status: WhatsappStatuses[1],
        updatedAt: "2025-10-15",
        updatedBy: "Admin",
      },
    ];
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
