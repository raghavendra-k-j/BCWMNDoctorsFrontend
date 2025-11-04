import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import type {
  NotificationUseCaseItem,
  PaginatedResponse,
} from "../models/notification-medium-model";


const MOCK_USE_CASES: NotificationUseCaseItem[] = [
  {
    label: "Appointment Created",
    email: true,
    sms: false,
    whatsapp: false,
    inAppPush: true,
  },
  {
    label: "Payment Failed",
    email: true,
    sms: true,
    whatsapp: false,
    inAppPush: false,
  },
  {
    label: "Appointment Reminder",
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
      const total = MOCK_USE_CASES.length;

      return ResEither.data({
        data,
        total,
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
            description: "The provided use case label already exists in the system.",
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
            description: "The requested use case could not be found.",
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
    await delay(200); // mock delay for testing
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
            description: "The requested use case could not be found.",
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
