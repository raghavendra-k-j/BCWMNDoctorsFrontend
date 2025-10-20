import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import type { EmailTemplate } from "../models/model";

export const EmailUseCases = [
  { label: "User Registration", value: "registration" },
  { label: "Appointment Confirmation", value: "appointment" },
  { label: "Password Reset", value: "password_reset" },
  { label: "Donation Thank You", value: "donation_thanks" },
];

export const EmailStatuses = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export class EmailTemplateService {
  async fetchTemplates(): Promise<ResEither<AppError, EmailTemplate[]>> {
    try {
      await new Promise((res) => setTimeout(res, 400));

      const templates: EmailTemplate[] = [
        {
          id: 1,
          useCase: EmailUseCases[0],
          subject: "Welcome to Our Platform!",
          body: `<p>Hi {{user_name}},</p><p>Welcome to our platform!</p>`,
          placeholders: ["{{user_name}}"],
          status: EmailStatuses[0],
          updatedAt: "2025-10-14",
          updatedBy: "Admin",
        },
        {
          id: 2,
          useCase: EmailUseCases[1],
          subject: "Appointment Confirmed",
          body: `<p>Hi {{user_name}},</p><p>Your appointment is confirmed for {{date}}.</p>`,
          placeholders: ["{{user_name}}", "{{date}}"],
          status: EmailStatuses[1],
          updatedAt: "2025-10-18",
          updatedBy: "Pastor John",
        },
      ];

      return ResEither.data(templates);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }
}
