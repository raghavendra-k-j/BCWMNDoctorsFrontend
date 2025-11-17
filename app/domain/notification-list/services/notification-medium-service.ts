import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import type {
  NotificationUseCaseItem,
  PaginatedResponse,
} from "../models/notification-medium-model";

const MOCK_USE_CASES: NotificationUseCaseItem[] = [
  {
    label: "Appointment Created",
    description: "Triggered when an appointment is created.",
    email: true,
    sms: false,
    whatsapp: false,
    inAppPush: true,
  },
  {
    label: "Payment Failed",
    description: "Sent when payment fails.",
    email: true,
    sms: true,
    whatsapp: false,
    inAppPush: false,
  },
  {
    label: "Appointment Reminder",
    description: "Reminder sent before appointment time.",
    email: true,
    sms: true,
    whatsapp: true,
    inAppPush: true,
  },
];

class NotificationMediumService {
  async fetchUseCases(
    page: number,
    pageSize: number
  ): Promise<ResEither<AppError, PaginatedResponse<NotificationUseCaseItem>>> {
    try {
      await delay(300);
      const start = (page - 1) * pageSize;
      const data = MOCK_USE_CASES.slice(start, start + pageSize);

      return ResEither.data({
        data,
        total: MOCK_USE_CASES.length,
        page,
        pageSize,
      });
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
    }
  }

  async addUseCase(item: NotificationUseCaseItem): Promise<ResEither<AppError, null>> {
    try {
      const exists = MOCK_USE_CASES.some((uc) => uc.label === item.label);
      if (exists) {
        return ResEither.error(
          new AppError({
            message: "A use case with this label already exists.",
            description: "Duplicate use case label.",
          })
        );
      }

      MOCK_USE_CASES.push(item);
      await delay(200);
      return ResEither.data(null);
    } catch (error) {
      return ResEither.error(AppError.fromAny(error));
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
