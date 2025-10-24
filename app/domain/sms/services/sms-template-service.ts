import type { SmsTemplate } from "@/domain/sms/models/sms-template";

// Static lists
export const SmsUseCases = [
  { value: "appointment_reminder", label: "Appointment Reminder" },
  { value: "payment_confirmation", label: "Payment Confirmation" },
  { value: "welcome_message", label: "Welcome Message" },
  { value: "custom", label: "Custom" },
];

export const SmsStatuses = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export class SmsTemplateService {
  async fetchTemplates(): Promise<SmsTemplate[]> {
    await new Promise((res) => setTimeout(res, 400)); // simulate API

    return [
      {
        id: 1,
        useCase: SmsUseCases[0],
        message: "Welcome to our service!",
        status: SmsStatuses[0],
        updatedAt: "2025-10-10",
        updatedBy: "Admin",
      },
      {
        id: 2,
        useCase: SmsUseCases[2],
        message: "Your Bible class starts at 10 AM tomorrow.",
        status: SmsStatuses[1],
        updatedAt: "2025-10-14",
        updatedBy: "John Doe",
      },
    ];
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
