export interface SmsTemplate {
  id?: string | number;               // Support both string (mock) and number (frontend)
  useCase: { label: string; value: string };
  status: { label: string; value: string };
  message: string;
  variables?: string;
  createdAt?: string;
  updatedAt?: string;
  //updatedBy?: string;
}
