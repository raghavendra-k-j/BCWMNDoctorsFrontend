import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import type { WhatsappMessage } from "../models/whatsapp-message";

// Centralized constants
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
  async fetchMessages(): Promise<ResEither<AppError, WhatsappMessage[]>> {
    try {
      await new Promise((res) => setTimeout(res, 400));

      const messages: WhatsappMessage[] = [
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

      return ResEither.data(messages);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }

  // Optional: mock endpoints for dropdowns if needed
  async fetchUseCases(): Promise<ResEither<AppError, typeof WhatsappUseCases>> {
    try {
      await new Promise((res) => setTimeout(res, 200));
      return ResEither.data(WhatsappUseCases);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }

  async fetchStatuses(): Promise<ResEither<AppError, typeof WhatsappStatuses>> {
    try {
      await new Promise((res) => setTimeout(res, 200));
      return ResEither.data(WhatsappStatuses);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }
}