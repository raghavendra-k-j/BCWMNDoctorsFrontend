import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import type {
  NotificationUseCaseItem,
  PaginatedResponse,
} from "../models/notification-medium-model";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";

const MOCK_USE_CASES: NotificationUseCaseItem[] = [
  { label: "Appointment Created", description: "Triggered when an appointment is created.", email: true, sms: false, whatsapp: false, inAppPush: true },
  { label: "Payment Failed", description: "Sent when payment fails.", email: true, sms: true, whatsapp: false, inAppPush: false },
  { label: "Appointment Reminder", description: "Reminder sent before appointment time.", email: true, sms: true, whatsapp: true, inAppPush: true },
  { label: "Payment Success", description: "Sent when payment is successful.", email: true, sms: false, whatsapp: true, inAppPush: true },
  { label: "Invoice Generated", description: "Invoice generated for user.", email: true, sms: false, whatsapp: false, inAppPush: true },
  { label: "Subscription Expiring", description: "Notification for subscription expiry.", email: true, sms: true, whatsapp: false, inAppPush: false },
  { label: "New Message", description: "User received a new message.", email: false, sms: true, whatsapp: true, inAppPush: true },
  { label: "Password Changed", description: "Triggered when user changes password.", email: true, sms: false, whatsapp: false, inAppPush: true },
  { label: "Profile Updated", description: "Sent when profile is updated.", email: true, sms: false, whatsapp: true, inAppPush: false },
  { label: "New Login Detected", description: "Notification for new login.", email: true, sms: true, whatsapp: false, inAppPush: true },
  { label: "Appointment Cancelled", description: "Sent when an appointment is cancelled.", email: true, sms: true, whatsapp: true, inAppPush: true },
  { label: "Refund Processed", description: "Notification when a refund is processed.", email: true, sms: false, whatsapp: false, inAppPush: true },
  { label: "Trial Ending", description: "Sent when trial period is ending.", email: true, sms: true, whatsapp: false, inAppPush: false },
  { label: "Feedback Request", description: "Request for user feedback.", email: true, sms: false, whatsapp: true, inAppPush: true },
  { label: "Promotion Available", description: "Promotion or offer available.", email: true, sms: true, whatsapp: true, inAppPush: false },
  { label: "Security Alert", description: "Important security notification.", email: true, sms: true, whatsapp: true, inAppPush: true },
  { label: "Weekly Summary", description: "Weekly activity summary.", email: true, sms: false, whatsapp: false, inAppPush: true },
  { label: "Monthly Statement", description: "Monthly account statement.", email: true, sms: false, whatsapp: true, inAppPush: false },
  { label: "New Feature Release", description: "Notification for new feature.", email: true, sms: true, whatsapp: false, inAppPush: true },
  { label: "System Maintenance", description: "Notification for system maintenance.", email: true, sms: false, whatsapp: false, inAppPush: true },
  { label: "Appointment Rescheduled", description: "Sent when an appointment is rescheduled.", email: true, sms: true, whatsapp: true, inAppPush: true },
  { label: "Low Balance Alert", description: "Notification for low balance.", email: true, sms: true, whatsapp: false, inAppPush: true },
  { label: "Document Uploaded", description: "User uploaded a new document.", email: true, sms: false, whatsapp: true, inAppPush: false },
  { label: "Team Invitation", description: "Invitation to join a team.", email: true, sms: true, whatsapp: true, inAppPush: true },
  { label: "Event Reminder", description: "Reminder for upcoming event.", email: true, sms: false, whatsapp: true, inAppPush: true },
  { label: "Subscription Renewed", description: "Subscription has been renewed.", email: true, sms: true, whatsapp: false, inAppPush: true },
  { label: "Account Locked", description: "User account locked for security.", email: true, sms: true, whatsapp: true, inAppPush: true },
  { label: "New Comment", description: "User received a new comment.", email: false, sms: true, whatsapp: true, inAppPush: true },
  { label: "Task Assigned", description: "New task assigned to user.", email: true, sms: false, whatsapp: true, inAppPush: true },
  { label: "Ticket Closed", description: "Support ticket has been closed.", email: true, sms: true, whatsapp: false, inAppPush: true },
  { label: "Birthday Reminder", description: "Birthday notification for user.", email: true, sms: false, whatsapp: true, inAppPush: true },
];


class NotificationMediumService {
  async fetchUseCases(
    page: number,
    pageSize: number
  ): Promise<ResEither<AppError, PaginatedResponse<NotificationUseCaseItem>>> {
    try {
      // Proper request body matching Swagger example
      const requestBody = {
        page: page - 1,      // backend is 0-based
        size: pageSize,
        sortDir: "asc",
        filters: {
          additionalProp1: "string",
          additionalProp2: "string",
          additionalProp3: "string"
        },
        sortFields: {
          additionalProp1: "string",
          additionalProp2: "string",
          additionalProp3: "string"
        },
        operators: {
          additionalProp1: "string",
          additionalProp2: "string",
          additionalProp3: "string"
        },
        isActive: 1
      };

      // Make POST request (required by backend)
      const response = await api.client.post(
        `/dev/api/api/notification-channel/search`,
        requestBody
      );

      // Map the response data to NotificationUseCaseItem[]
      const content = response.data?.content ?? [];
      const mapped: NotificationUseCaseItem[] = content.map((item: any) => ({
        label: item.notifName ?? "",
        description: item.notifDescription ?? "",
        email: item.notifEmailEnabled ?? false,
        sms: item.notifSmsEnabled ?? false,
        whatsapp: item.notifWhatsappEnabled ?? false,
        inAppPush: item.notifInappEnabled ?? false,
      }));

      // Return paginated response
      return ResEither.data({
        data: mapped,
        total: response.data?.totalElements ?? mapped.length,
        page,
        pageSize,
      });

    } catch (error) {
      return ResEither.error(parseApiError(error));
    }
  
}

async addUseCase(item: NotificationUseCaseItem): Promise<ResEither<AppError, null>> {
  try {
    // Prepare API request body format
    const reqBody = {       // or generate a code if needed
      notifName: item.label,
      notifDescription: item.description,
      notifSmsEnabled: item.sms,
      notifEmailEnabled: item.email,
      notifWhatsappEnabled: item.whatsapp,
      notifInappEnabled: item.inAppPush,
    };

    // Call backend API
    const response = await api.client.post(
      "/dev/api/api/notification-channel",
      reqBody
    );

    // Backend returns created object → but we need only success
    return ResEither.data(null);

  } catch (error) {
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}


  async updateUseCase(
    label: string,
    changes: Partial<NotificationUseCaseItem>
  ): Promise<ResEither<AppError, null>> {
    try {
      const index = MOCK_USE_CASES.findIndex((u) => u.label === label);
      if (index === -1) {
        return ResEither.error(
          new AppError({
            message: "Use case not found",
            description: "Unable to update.",
          })
        );
      }

      MOCK_USE_CASES[index] = { ...MOCK_USE_CASES[index], ...changes };
      await delay(200);
      return ResEither.data(null);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }

  async checkUseCaseExists(label: string): Promise<ResEither<AppError, boolean>> {
    try {
      await delay(200);
      const exists = MOCK_USE_CASES.some(
        (uc) => uc.label.toLowerCase() === label.trim().toLowerCase()
      );
      return ResEither.data(exists);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }

  async deleteUseCase(label: string): Promise<ResEither<AppError, null>> {
    try {
      const index = MOCK_USE_CASES.findIndex((u) => u.label === label);
      if (index === -1) {
        return ResEither.error(
          new AppError({
            message: "Use case not found",
            description: "Unable to delete.",
          })
        );
      }

      MOCK_USE_CASES.splice(index, 1);
      await delay(200);
      return ResEither.data(null);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const notificationMediumService = new NotificationMediumService();
