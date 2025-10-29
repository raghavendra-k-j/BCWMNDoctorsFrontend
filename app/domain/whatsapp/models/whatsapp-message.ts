export interface WhatsappTemplate {
  id?: string | number;
  useCase: { label: string; value: string };
  status: { label: string; value: string };
  message: string;
  customVariables?: string;
  createdAt?: string;
  updatedAt?: string;
  // updatedBy?: string;
}


