// domain/notification-medium/models/notification-medium-model.ts

export type NotificationMediumType = "email" | "sms" | "whatsapp" | "push";

export interface NotificationUseCaseItem {
  label: string;
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  push: boolean;
}

// This type represents a paginated API response
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
