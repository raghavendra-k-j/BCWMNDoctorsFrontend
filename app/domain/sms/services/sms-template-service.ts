import type { SmsTemplate } from "../models/sms-template";

// ✅ Mock database
const MOCK_SMS_TEMPLATES: Record<string, SmsTemplate> = {
  "1": {
    id: "1",
    useCase: { value: "appointment_reminder", label: "Appointment Reminder" },
    status: { value: "active", label: "Active" },
    message:
      "Reminder: Your appointment with {{doctor_name}} is scheduled for {{date}} at {{time}}.",
    variables: "{{doctor_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-10",
  },
  "2": {
    id: "2",
    useCase: { value: "payment_confirmation", label: "Payment Confirmation" },
    status: { value: "inactive", label: "Inactive" },
    message:
      "Hi {{user_name}}, we’ve received your payment of {{amount}} successfully.",
    variables: "{{user_name}}, {{amount}}",
    updatedAt: "2025-10-14",
  },
  "3": {
    id: "3",
    useCase: { value: "user_signup", label: "User Signup" },
    status: { value: "active", label: "Active" },
    message:
      "Welcome to our service, {{user_name}}! Your account has been created.",
    variables: "{{user_name}}",
    updatedAt: "2025-10-15",
  },

  // ✅ 25 Dummy Hospital-Patient Templates
  "4": {
    id: "4",
    useCase: { value: "lab_test_reminder", label: "Lab Test Reminder" },
    status: { value: "active", label: "Active" },
    message:
      "Reminder: Your lab test for {{test_name}} is scheduled on {{date}} at {{time}}.",
    variables: "{{test_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-16",
  },
  "5": {
    id: "5",
    useCase: { value: "lab_result_ready", label: "Lab Result Ready" },
    status: { value: "active", label: "Active" },
    message:
      "Hello {{patient_name}}, your lab results for {{test_name}} are ready. Please log in to the portal to view.",
    variables: "{{patient_name}}, {{test_name}}",
    updatedAt: "2025-10-16",
  },
  "6": {
    id: "6",
    useCase: { value: "prescription_ready", label: "Prescription Ready" },
    status: { value: "active", label: "Active" },
    message:
      "Dear {{patient_name}}, your prescription from Dr. {{doctor_name}} is ready for pickup at {{pharmacy_name}}.",
    variables: "{{patient_name}}, {{doctor_name}}, {{pharmacy_name}}",
    updatedAt: "2025-10-17",
  },
  "7": {
    id: "7",
    useCase: { value: "discharge_notification", label: "Discharge Notification" },
    status: { value: "active", label: "Active" },
    message:
      "Hi {{patient_name}}, you have been discharged from {{department_name}}. We wish you a speedy recovery!",
    variables: "{{patient_name}}, {{department_name}}",
    updatedAt: "2025-10-18",
  },
  "8": {
    id: "8",
    useCase: { value: "follow_up_reminder", label: "Follow-up Reminder" },
    status: { value: "active", label: "Active" },
    message:
      "Dear {{patient_name}}, your follow-up appointment with Dr. {{doctor_name}} is on {{date}} at {{time}}.",
    variables: "{{patient_name}}, {{doctor_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-18",
  },
  "9": {
    id: "9",
    useCase: { value: "vaccination_reminder", label: "Vaccination Reminder" },
    status: { value: "active", label: "Active" },
    message:
      "Reminder: Your vaccination for {{vaccine_name}} is due on {{date}} at {{time}}.",
    variables: "{{vaccine_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-19",
  },
  "10": {
    id: "10",
    useCase: { value: "doctor_availability", label: "Doctor Availability" },
    status: { value: "active", label: "Active" },
    message:
      "Dr. {{doctor_name}} will be available for consultations from {{start_date}} to {{end_date}}.",
    variables: "{{doctor_name}}, {{start_date}}, {{end_date}}",
    updatedAt: "2025-10-20",
  },
  "11": {
    id: "11",
    useCase: { value: "health_checkup_reminder", label: "Health Checkup Reminder" },
    status: { value: "active", label: "Active" },
    message:
      "Dear {{patient_name}}, it’s time for your annual health check-up. Schedule your appointment soon!",
    variables: "{{patient_name}}",
    updatedAt: "2025-10-21",
  },
  "12": {
    id: "12",
    useCase: { value: "insurance_claim_update", label: "Insurance Claim Update" },
    status: { value: "active", label: "Active" },
    message:
      "Hi {{patient_name}}, your insurance claim for {{claim_number}} has been {{status}}.",
    variables: "{{patient_name}}, {{claim_number}}, {{status}}",
    updatedAt: "2025-10-22",
  },
  "13": {
    id: "13",
    useCase: { value: "emergency_alert", label: "Emergency Alert" },
    status: { value: "active", label: "Active" },
    message:
      "Emergency Alert: {{message}}. Please contact {{contact_number}} immediately.",
    variables: "{{message}}, {{contact_number}}",
    updatedAt: "2025-10-22",
  },
  "14": {
    id: "14",
    useCase: { value: "medicine_refill_reminder", label: "Medicine Refill Reminder" },
    status: { value: "active", label: "Active" },
    message:
      "Reminder: Your medicine {{medicine_name}} is due for refill. Please visit {{pharmacy_name}} to renew.",
    variables: "{{medicine_name}}, {{pharmacy_name}}",
    updatedAt: "2025-10-23",
  },
  "15": {
    id: "15",
    useCase: { value: "thank_you_visit", label: "Thank You Visit" },
    status: { value: "active", label: "Active" },
    message:
      "Thank you {{patient_name}} for visiting {{hospital_name}}. We wish you good health!",
    variables: "{{patient_name}}, {{hospital_name}}",
    updatedAt: "2025-10-24",
  },
  "16": {
    id: "16",
    useCase: { value: "test_reschedule_notice", label: "Test Reschedule Notice" },
    status: { value: "active", label: "Active" },
    message:
      "Dear {{patient_name}}, your test for {{test_name}} has been rescheduled to {{date}} at {{time}}.",
    variables: "{{patient_name}}, {{test_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-25",
  },
  "17": {
    id: "17",
    useCase: { value: "appointment_cancellation", label: "Appointment Cancellation" },
    status: { value: "active", label: "Active" },
    message:
      "Hi {{patient_name}}, your appointment with Dr. {{doctor_name}} on {{date}} has been cancelled.",
    variables: "{{patient_name}}, {{doctor_name}}, {{date}}",
    updatedAt: "2025-10-26",
  },
  "18": {
    id: "18",
    useCase: { value: "doctor_on_leave", label: "Doctor On Leave" },
    status: { value: "inactive", label: "Inactive" },
    message:
      "Dear patient, Dr. {{doctor_name}} will be on leave from {{start_date}} to {{end_date}}. Please reschedule your appointment.",
    variables: "{{doctor_name}}, {{start_date}}, {{end_date}}",
    updatedAt: "2025-10-27",
  },
  "19": {
    id: "19",
    useCase: { value: "health_tips", label: "Health Tips" },
    status: { value: "active", label: "Active" },
    message:
      "Tip of the day: {{tip_message}}. Stay healthy and hydrated!",
    variables: "{{tip_message}}",
    updatedAt: "2025-10-27",
  },
  "20": {
    id: "20",
    useCase: { value: "blood_donation_request", label: "Blood Donation Request" },
    status: { value: "active", label: "Active" },
    message:
      "Urgent: We need blood donors of group {{blood_group}} at {{hospital_name}}. Please contact {{contact_number}}.",
    variables: "{{blood_group}}, {{hospital_name}}, {{contact_number}}",
    updatedAt: "2025-10-28",
  },
  "21": {
    id: "21",
    useCase: { value: "new_department_opening", label: "New Department Opening" },
    status: { value: "active", label: "Active" },
    message:
      "We’re excited to announce the opening of our new {{department_name}} department at {{hospital_name}}!",
    variables: "{{department_name}}, {{hospital_name}}",
    updatedAt: "2025-10-29",
  },
  "22": {
    id: "22",
    useCase: { value: "billing_reminder", label: "Billing Reminder" },
    status: { value: "active", label: "Active" },
    message:
      "Dear {{patient_name}}, your pending hospital bill of {{amount}} is due on {{due_date}}.",
    variables: "{{patient_name}}, {{amount}}, {{due_date}}",
    updatedAt: "2025-10-29",
  },
  "23": {
    id: "23",
    useCase: { value: "surgery_confirmation", label: "Surgery Confirmation" },
    status: { value: "active", label: "Active" },
    message:
      "Hi {{patient_name}}, your surgery with Dr. {{doctor_name}} is confirmed for {{date}} at {{time}}.",
    variables: "{{patient_name}}, {{doctor_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-30",
  },
  "24": {
    id: "24",
    useCase: { value: "diet_consultation_reminder", label: "Diet Consultation Reminder" },
    status: { value: "active", label: "Active" },
    message:
      "Reminder: Your diet consultation with {{dietician_name}} is on {{date}} at {{time}}.",
    variables: "{{dietician_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-30",
  },
  "25": {
    id: "25",
    useCase: { value: "physiotherapy_session", label: "Physiotherapy Session" },
    status: { value: "active", label: "Active" },
    message:
      "Hi {{patient_name}}, your physiotherapy session is scheduled for {{date}} at {{time}} with {{therapist_name}}.",
    variables: "{{patient_name}}, {{date}}, {{time}}, {{therapist_name}}",
    updatedAt: "2025-10-31",
  },
  "26": {
    id: "26",
    useCase: { value: "feedback_request", label: "Feedback Request" },
    status: { value: "active", label: "Active" },
    message:
      "Dear {{patient_name}}, please share your feedback on your recent visit to {{hospital_name}}. Your opinion matters!",
    variables: "{{patient_name}}, {{hospital_name}}",
    updatedAt: "2025-10-31",
  },
  "27": {
    id: "27",
    useCase: { value: "outpatient_registration", label: "Outpatient Registration" },
    status: { value: "active", label: "Active" },
    message:
      "Hello {{patient_name}}, your outpatient registration is confirmed for {{date}} at {{department_name}}.",
    variables: "{{patient_name}}, {{date}}, {{department_name}}",
    updatedAt: "2025-11-01",
  },
  "28": {
    id: "28",
    useCase: { value: "bed_allocation_notice", label: "Bed Allocation Notice" },
    status: { value: "active", label: "Active" },
    message:
      "Dear {{patient_name}}, your bed has been allocated in room {{room_number}} at {{ward_name}}.",
    variables: "{{patient_name}}, {{room_number}}, {{ward_name}}",
    updatedAt: "2025-11-01",
  },
};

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

export class SmsTemplateService {
  async fetchTemplates(): Promise<SmsTemplate[]> {
    await new Promise((res) => setTimeout(res, 400));
    return Object.values(MOCK_SMS_TEMPLATES);
  }

  async getSmsTemplate(id: string): Promise<SmsTemplate> {
    await new Promise((res) => setTimeout(res, 300));
    const template = MOCK_SMS_TEMPLATES[id];
    if (!template) throw new Error(`SMS template with id ${id} not found`);
    return template;
  }

  async createSmsTemplate(data: SmsTemplate) {
    await new Promise((res) => setTimeout(res, 300));
    const id = String(Math.floor(Math.random() * 1000));
    MOCK_SMS_TEMPLATES[id] = { ...data, id };
    return MOCK_SMS_TEMPLATES[id];
  }

  async updateSmsTemplate(id: string, data: SmsTemplate) {
    await new Promise((res) => setTimeout(res, 300));
    MOCK_SMS_TEMPLATES[id] = { ...data, id };
    return MOCK_SMS_TEMPLATES[id];
  }

  async checkUseCaseExists(useCase: string): Promise<boolean> {
    await new Promise((res) => setTimeout(res, 200));
    return Object.values(MOCK_SMS_TEMPLATES).some(
      (t) => t.useCase.value.toLowerCase() === useCase.toLowerCase()
    );
  }

  async fetchUseCases() {
    await new Promise((res) => setTimeout(res, 200));
    return SmsUseCases;
  }

  async fetchStatuses() {
    await new Promise((res) => setTimeout(res, 200));
    return SmsStatuses;
  }
}
