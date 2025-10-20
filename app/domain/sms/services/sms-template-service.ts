import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import type { SmsTemplate } from "@/domain/sms/models/sms-template";

// ✅ Centralized use cases and statuses inside the service
export const SmsUseCases = [
  { label: "User Registration", value: "user_registration" },
  { label: "Password Reset", value: "password_reset" },
  { label: "Event Reminder", value: "event_reminder" },
  { label: "Donation Acknowledgment", value: "donation_ack" },
];

export const SmsStatuses = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export class SmsTemplateService {
  async fetchTemplates(): Promise<ResEither<AppError, SmsTemplate[]>> {
    try {
      await new Promise((res) => setTimeout(res, 400));

      const templates: SmsTemplate[] = [
        {
          id: 1,
          useCase: SmsUseCases[0], // ✅ use reference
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

      return ResEither.data(templates);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }

  // Optional: mock endpoints for dropdowns if needed
  async fetchUseCases(): Promise<ResEither<AppError, typeof SmsUseCases>> {
    try {
      await new Promise((res) => setTimeout(res, 200));
      return ResEither.data(SmsUseCases);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }

  async fetchStatuses(): Promise<ResEither<AppError, typeof SmsStatuses>> {
    try {
      await new Promise((res) => setTimeout(res, 200));
      return ResEither.data(SmsStatuses);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }
}
