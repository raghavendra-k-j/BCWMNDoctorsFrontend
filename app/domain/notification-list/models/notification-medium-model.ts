export type NotificationMediumType = "email" | "sms" | "whatsapp" | "inAppPush";

export interface NotificationUseCaseItem {
  label: string;
  description: string; // ⬅ NEW FIELD
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  inAppPush: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
