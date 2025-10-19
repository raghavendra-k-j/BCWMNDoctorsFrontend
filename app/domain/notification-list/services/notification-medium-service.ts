// domain/notification-medium/services/notification-medium-service.ts

import type {
  NotificationUseCaseItem,
  PaginatedResponse,
} from "../models/notification-medium-model";

// Mock data for local testing (can be replaced with API calls)
const MOCK_USE_CASES: NotificationUseCaseItem[] = [
  {
    label: "Order Created",
    email: true,
    sms: false,
    whatsapp: false,
    push: true,
  },
  {
    label: "Payment Failed",
    email: true,
    sms: true,
    whatsapp: false,
    push: false,
  },
  {
    label: "Shipment Delivered",
    email: true,
    sms: true,
    whatsapp: true,
    push: true,
  },
];

export class NotificationMediumService {
  async fetchUseCases(
    page: number,
    pageSize: number
  ): Promise<PaginatedResponse<NotificationUseCaseItem>> {
    // Simulate API pagination
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const data = MOCK_USE_CASES.slice(start, end);
    const total = MOCK_USE_CASES.length;

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    return {
      data,
      total,
      page,
      pageSize,
    };
  }

  async addUseCase(item: NotificationUseCaseItem): Promise<void> {
    // Simulate POST API
    MOCK_USE_CASES.push(item);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  async updateUseCase(label: string, changes: Partial<NotificationUseCaseItem>): Promise<void> {
    const index = MOCK_USE_CASES.findIndex((u) => u.label === label);
    if (index === -1) throw new Error("Use case not found");

    MOCK_USE_CASES[index] = { ...MOCK_USE_CASES[index], ...changes };
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  async deleteUseCase(label: string): Promise<void> {
    const index = MOCK_USE_CASES.findIndex((u) => u.label === label);
    if (index === -1) throw new Error("Use case not found");

    MOCK_USE_CASES.splice(index, 1);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
}

export const notificationMediumService = new NotificationMediumService();
