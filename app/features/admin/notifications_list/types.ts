export type NotificationMediumType = "email" | "sms" | "whatsapp" | "push";

export interface NotificationUseCaseItem {
  label: string;
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  push: boolean;
}
