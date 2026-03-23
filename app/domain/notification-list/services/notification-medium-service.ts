import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { ResEither } from "@/core/utils/res-either";
import type {
  NotificationUseCaseItem,
  NotificationUseCaseItemnew,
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
];

class NotificationMediumService {
  async fetchUseCases(
    page: number,
    pageSize: number
  ): Promise<ResEither<AppError, PaginatedResponse<NotificationUseCaseItem>>> {
    try {
      const requestBody = {
        page: page - 1,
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

      const response = await api.client.post(
        `/dev/api/api/notification-channel/search`,
        requestBody
      );

      const content = response.data?.content ?? [];
      const mapped: NotificationUseCaseItem[] = content.map((item: any) => ({
        label: item.notifName ?? "",
        description: item.notifDescription ?? "",
        email: item.notifEmailEnabled ?? false,
        sms: item.notifSmsEnabled ?? false,
        whatsapp: item.notifWhatsappEnabled ?? false,
        inAppPush: item.notifInappEnabled ?? false,
        notifCode: item.notifCode ?? "",
        id: item.id ?? "", // ✅ FIXED: Now capturing id from backend
      }));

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
      const reqBody = {
        notifName: item.label,
        notifDescription: item.description,
        notifSmsEnabled: item.sms,
        notifEmailEnabled: item.email,
        notifWhatsappEnabled: item.whatsapp,
        notifInappEnabled: item.inAppPush,
      };

      await api.client.post(
        "/dev/api/api/notification-channel",
        reqBody
      );

      return ResEither.data(null);

    } catch (error) {
      const appError = parseApiError(error);
      return ResEither.error(appError);
    }
  }

  async getUseCaseByCode(notifCode: string): Promise<ResEither<AppError, NotificationUseCaseItem>> {
    try {
      const response = await api.client.get(`/dev/api/api/notification-channel/${notifCode}`);
      const data = response.data;

      const mapped: NotificationUseCaseItem = {
        label: data.notifName ?? "",
        description: data.notifDescription ?? "",
        email: data.notifEmailEnabled ?? false,
        sms: data.notifSmsEnabled ?? false,
        whatsapp: data.notifWhatsappEnabled ?? false,
        inAppPush: data.notifInappEnabled ?? false,
        notifCode: data.notifCode ?? "",
        id: data.id ?? "", // ✅ FIXED: Now capturing id from backend
      };

      return ResEither.data(mapped);
    } catch (error) {
      return ResEither.error(parseApiError(error));
    }
  }

  async updateUseCase(
    notifCode: string,
    changes: Partial<NotificationUseCaseItem>
  ): Promise<ResEither<AppError, null>> {
    try {
      const reqBody = {
        notifName: changes.label,
        notifDescription: changes.description,
        notifSmsEnabled: changes.sms,
        notifEmailEnabled: changes.email,
        notifWhatsappEnabled: changes.whatsapp,
        notifInappEnabled: changes.inAppPush,
        id: changes.id, // ✅ FIXED: Now properly passing id to backend
      };

      await api.client.post(
        `/dev/api/api/notification-channel/${notifCode}/update`,
        reqBody
      );

      return ResEither.data(null);
    } catch (error) {
      return ResEither.error(parseApiError(error));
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
      return ResEither.error(toAppError(error));
    }
  }

  async deleteUseCase(notifCode: string): Promise<ResEither<AppError, null>> {
    try {
      const response = await api.client.post(
        `/dev/api/api/notification-channel/${notifCode}/deactivate`
      );

      return ResEither.data(null);
    } catch (error) {
      const apiError = parseApiError(error);
      return ResEither.error(apiError);
    }
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const notificationMediumService = new NotificationMediumService();