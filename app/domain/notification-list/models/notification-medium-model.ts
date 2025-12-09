export type NotificationMediumType = "email" | "sms" | "whatsapp" | "inAppPush";

export interface NotificationUseCaseItem {
  label: string;
  description: string;
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  inAppPush: boolean;
  notifCode?: string; // Added for backend tracking
  id?: string; // Added for backend tracking
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
export interface NotificationUseCaseItemnew {
  label: string;
  description: string;
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  inAppPush: boolean;
  // Added for backend tracking
}