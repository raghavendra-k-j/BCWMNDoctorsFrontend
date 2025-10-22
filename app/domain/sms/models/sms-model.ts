// domain/sms/models/sms-model.ts

export interface SmsTemplate {
  id?: string;
  useCase: string;
  status: string;
  message: string;
  createdAt?: string;
  updatedAt?: string;
}

// Dropdown enums
export const SmsUseCases = [
  { value: "appointment_reminder", label: "Appointment Reminder" },
  { value: "payment_confirmation", label: "Payment Confirmation" },
  { value: "welcome_message", label: "Welcome Message" },
  { value: "custom", label: "Custom" },
];

export const SmsStatuses = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
