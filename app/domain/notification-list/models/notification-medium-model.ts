export type NotificationMediumType = "email" | "sms" | "whatsapp" | "inAppPush";

export interface NotificationUseCaseItem {
  label: string;
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  inAppPush: boolean;
}

// This type represents a paginated API response
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
