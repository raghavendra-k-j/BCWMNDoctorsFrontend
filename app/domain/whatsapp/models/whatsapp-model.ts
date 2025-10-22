// domain/whatsapp/models/whatsapp-model.ts

export interface WhatsappTemplate {
  id?: string;
  useCase: string;
  status: string;
  message: string;
  createdAt?: string;
  updatedAt?: string;
}

// Dropdown enums for use case and status
export const WhatsappUseCases = [
  { value: "appointment_reminder", label: "Appointment Reminder" },
  { value: "follow_up", label: "Follow Up" },
  { value: "payment_confirmation", label: "Payment Confirmation" },
  { value: "welcome_message", label: "Welcome Message" },
  { value: "custom", label: "Custom" },
];

export const WhatsappStatuses = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
