// domain/whatsapp/models/whatsapp-model.ts

export interface WhatsappTemplate {
  id?: string;
  useCase: string;
  status: string;
  message: string;
  customVariables?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Dropdown enums for use case and status
export const WhatsappUseCases = [
  { value: "appointment_reminder", label: "Appointment Reminder" },
  { value: "follow_up", label: "Follow Up" },
  { value: "payment_reminder", label: "Payment Reminder" },
  { value: "thank_you", label: "Thank You Message" },
  { value: "feedback_request", label: "Feedback Request" },
];

export const WhatsappStatuses = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
