export interface SmsTemplate {
  id: number;
  useCase: { label: string; value: string };
  message: string;
  status: { label: string; value: string };
  updatedAt: string;
  updatedBy: string;
}
