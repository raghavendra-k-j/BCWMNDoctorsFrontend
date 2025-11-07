import type { EmailTemplate } from "../models/model";

// ✅ Mock "database"
const MOCK_EMAIL_TEMPLATES: Record<string, EmailTemplate> = {
  "1": {
    id: "1",
    useCase: { value: "user_signup", label: "User Signup" },
    status: { value: "active", label: "Active" },
    subject: "Welcome, {{user_name}}!",
    body: "<p>Hi {{user_name}},</p><p>Welcome to our healthcare portal!</p>",
    placeholders: "{{user_name}}",
    updatedAt: "2025-10-14",
    updatedBy: "Admin",
  },
  "2": {
    id: "2",
    useCase: { value: "password_reset", label: "Password Reset" },
    status: { value: "inactive", label: "Inactive" },
    subject: "Reset Your Password",
    body: "<p>Click <a href='{{reset_link}}'>here</a> to reset your password.</p>",
    placeholders: "{{reset_link}}",
    updatedAt: "2025-10-18",
    updatedBy: "John",
  },
  "4": {
    id: "4",
    useCase: { value: "appointment_created", label: "Appointment Created" },
    status: { value: "active", label: "Active" },
    subject: "Your Appointment Has Been Scheduled",
    body: "<p>Dear {{user_name}},</p><p>Your appointment is confirmed for {{appointment_date}} with Dr. {{doctor_name}}.</p>",
    placeholders: "{{user_name}}, {{appointment_date}}, {{doctor_name}}",
    updatedAt: "2025-10-21",
    updatedBy: "Admin",
  },
  "5": {
    id: "5",
    useCase: { value: "appointment_reminder", label: "Appointment Reminder" },
    status: { value: "active", label: "Active" },
    subject: "Reminder: Upcoming Appointment on {{appointment_date}}",
    body: "<p>Hi {{user_name}},</p><p>This is a reminder for your appointment on {{appointment_date}} at {{appointment_time}}.</p>",
    placeholders: "{{user_name}}, {{appointment_date}}, {{appointment_time}}",
    updatedAt: "2025-10-21",
    updatedBy: "Admin",
  },
  "6": {
    id: "6",
    useCase: { value: "payment_successful", label: "Payment Successful" },
    status: { value: "active", label: "Active" },
    subject: "Payment Received - Thank You!",
    body: "<p>Hi {{user_name}},</p><p>We’ve received your payment of {{amount}} successfully. Thank you for choosing {{hospital_name}}.</p>",
    placeholders: "{{user_name}}, {{amount}}, {{hospital_name}}",
    updatedAt: "2025-10-22",
    updatedBy: "Liam",
  },
  "7": {
    id: "7",
    useCase: { value: "payment_failed", label: "Payment Failed" },
    status: { value: "inactive", label: "Inactive" },
    subject: "Payment Attempt Unsuccessful",
    body: "<p>Hi {{user_name}},</p><p>Your payment of {{amount}} could not be processed. Please try again or contact billing support.</p>",
    placeholders: "{{user_name}}, {{amount}}",
    updatedAt: "2025-10-22",
    updatedBy: "Liam",
  },

  // ✅ 25 Hospital-Patient Email Templates
  "8": {
    id: "8",
    useCase: { value: "lab_test_reminder", label: "Lab Test Reminder" },
    status: { value: "active", label: "Active" },
    subject: "Upcoming Lab Test on {{date}}",
    body: "<p>Dear {{patient_name}},</p><p>Your lab test for {{test_name}} is scheduled on {{date}} at {{time}}.</p>",
    placeholders: "{{patient_name}}, {{test_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-23",
    updatedBy: "Admin",
  },
  "9": {
    id: "9",
    useCase: { value: "lab_results_ready", label: "Lab Results Ready" },
    status: { value: "active", label: "Active" },
    subject: "Your Lab Results are Ready",
    body: "<p>Dear {{patient_name}},</p><p>Your lab results for {{test_name}} are now available in your patient portal.</p>",
    placeholders: "{{patient_name}}, {{test_name}}",
    updatedAt: "2025-10-24",
    updatedBy: "Dr. Emily",
  },
  "10": {
    id: "10",
    useCase: { value: "follow_up_reminder", label: "Follow-up Reminder" },
    status: { value: "active", label: "Active" },
    subject: "Follow-up Appointment Reminder",
    body: "<p>Dear {{patient_name}},</p><p>Your follow-up with Dr. {{doctor_name}} is scheduled for {{date}} at {{time}}.</p>",
    placeholders: "{{patient_name}}, {{doctor_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-24",
    updatedBy: "Nurse Olivia",
  },
  "11": {
    id: "11",
    useCase: { value: "discharge_summary", label: "Discharge Summary" },
    status: { value: "active", label: "Active" },
    subject: "Your Discharge Summary is Ready",
    body: "<p>Dear {{patient_name}},</p><p>Your discharge summary for your stay at {{hospital_name}} is now available.</p>",
    placeholders: "{{patient_name}}, {{hospital_name}}",
    updatedAt: "2025-10-25",
    updatedBy: "Admin",
  },
  "12": {
    id: "12",
    useCase: { value: "medicine_refill_reminder", label: "Medicine Refill Reminder" },
    status: { value: "active", label: "Active" },
    subject: "Medicine Refill Reminder",
    body: "<p>Dear {{patient_name}},</p><p>Your prescription for {{medicine_name}} is due for refill. Please visit {{pharmacy_name}} soon.</p>",
    placeholders: "{{patient_name}}, {{medicine_name}}, {{pharmacy_name}}",
    updatedAt: "2025-10-25",
    updatedBy: "Pharmacy",
  },
  "13": {
    id: "13",
    useCase: { value: "vaccination_due", label: "Vaccination Due" },
    status: { value: "active", label: "Active" },
    subject: "Your Vaccination for {{vaccine_name}} is Due",
    body: "<p>Dear {{patient_name}},</p><p>Your vaccination for {{vaccine_name}} is scheduled for {{date}} at {{time}}.</p>",
    placeholders: "{{patient_name}}, {{vaccine_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-26",
    updatedBy: "Admin",
  },
  "14": {
    id: "14",
    useCase: { value: "billing_reminder", label: "Billing Reminder" },
    status: { value: "active", label: "Active" },
    subject: "Pending Hospital Bill",
    body: "<p>Dear {{patient_name}},</p><p>Your pending hospital bill of {{amount}} is due on {{due_date}}.</p>",
    placeholders: "{{patient_name}}, {{amount}}, {{due_date}}",
    updatedAt: "2025-10-27",
    updatedBy: "Finance",
  },
  "15": {
    id: "15",
    useCase: { value: "thank_you_visit", label: "Thank You for Visiting" },
    status: { value: "active", label: "Active" },
    subject: "Thank You for Visiting {{hospital_name}}",
    body: "<p>Dear {{patient_name}},</p><p>Thank you for choosing {{hospital_name}}. Wishing you good health!</p>",
    placeholders: "{{patient_name}}, {{hospital_name}}",
    updatedAt: "2025-10-27",
    updatedBy: "Admin",
  },
  "16": {
    id: "16",
    useCase: { value: "health_tip", label: "Health Tip of the Day" },
    status: { value: "active", label: "Active" },
    subject: "Today's Health Tip: {{tip_title}}",
    body: "<p>Hi {{patient_name}},</p><p>{{tip_content}}</p><p>Stay healthy, {{hospital_name}} Care Team.</p>",
    placeholders: "{{patient_name}}, {{tip_title}}, {{tip_content}}, {{hospital_name}}",
    updatedAt: "2025-10-28",
    updatedBy: "Dr. Sara",
  },
  "17": {
    id: "17",
    useCase: { value: "feedback_request", label: "Feedback Request" },
    status: { value: "active", label: "Active" },
    subject: "We Value Your Feedback",
    body: "<p>Dear {{patient_name}},</p><p>Please take a moment to share feedback on your recent experience at {{hospital_name}}.</p>",
    placeholders: "{{patient_name}}, {{hospital_name}}",
    updatedAt: "2025-10-29",
    updatedBy: "Admin",
  },
  "18": {
    id: "18",
    useCase: { value: "doctor_availability", label: "Doctor Availability Update" },
    status: { value: "inactive", label: "Inactive" },
    subject: "Dr. {{doctor_name}}'s Availability Update",
    body: "<p>Dear {{patient_name}},</p><p>Dr. {{doctor_name}} will be on leave from {{start_date}} to {{end_date}}. Please reschedule if needed.</p>",
    placeholders: "{{patient_name}}, {{doctor_name}}, {{start_date}}, {{end_date}}",
    updatedAt: "2025-10-30",
    updatedBy: "Scheduling Team",
  },
  "19": {
    id: "19",
    useCase: { value: "insurance_update", label: "Insurance Claim Update" },
    status: { value: "active", label: "Active" },
    subject: "Your Insurance Claim Update",
    body: "<p>Dear {{patient_name}},</p><p>Your insurance claim (Ref: {{claim_number}}) has been {{claim_status}}.</p>",
    placeholders: "{{patient_name}}, {{claim_number}}, {{claim_status}}",
    updatedAt: "2025-10-31",
    updatedBy: "Insurance Desk",
  },
  "20": {
    id: "20",
    useCase: { value: "surgery_confirmation", label: "Surgery Confirmation" },
    status: { value: "active", label: "Active" },
    subject: "Surgery Confirmation for {{date}}",
    body: "<p>Dear {{patient_name}},</p><p>Your surgery with Dr. {{doctor_name}} is confirmed for {{date}} at {{time}}.</p>",
    placeholders: "{{patient_name}}, {{doctor_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-31",
    updatedBy: "Admin",
  },
  "21": {
    id: "21",
    useCase: { value: "diet_consultation", label: "Diet Consultation Reminder" },
    status: { value: "active", label: "Active" },
    subject: "Diet Consultation Scheduled for {{date}}",
    body: "<p>Hi {{patient_name}},</p><p>Your diet consultation with {{dietician_name}} is on {{date}} at {{time}}.</p>",
    placeholders: "{{patient_name}}, {{dietician_name}}, {{date}}, {{time}}",
    updatedAt: "2025-11-01",
    updatedBy: "Diet Dept",
  },
  "22": {
    id: "22",
    useCase: { value: "bed_allocation", label: "Bed Allocation Notice" },
    status: { value: "active", label: "Active" },
    subject: "Your Bed Has Been Allocated",
    body: "<p>Dear {{patient_name}},</p><p>Your bed has been allocated in Room {{room_number}} (Ward: {{ward_name}}).</p>",
    placeholders: "{{patient_name}}, {{room_number}}, {{ward_name}}",
    updatedAt: "2025-11-01",
    updatedBy: "Admissions",
  },
  "23": {
    id: "23",
    useCase: { value: "outpatient_registration", label: "Outpatient Registration" },
    status: { value: "active", label: "Active" },
    subject: "Outpatient Registration Confirmed",
    body: "<p>Dear {{patient_name}},</p><p>Your outpatient registration is confirmed for {{date}} at {{department_name}}.</p>",
    placeholders: "{{patient_name}}, {{date}}, {{department_name}}",
    updatedAt: "2025-11-02",
    updatedBy: "Reception",
  },
  "24": {
    id: "24",
    useCase: { value: "physiotherapy_session", label: "Physiotherapy Session Reminder" },
    status: { value: "active", label: "Active" },
    subject: "Reminder: Physiotherapy Session on {{date}}",
    body: "<p>Dear {{patient_name}},</p><p>Your physiotherapy session is scheduled for {{date}} at {{time}} with {{therapist_name}}.</p>",
    placeholders: "{{patient_name}}, {{date}}, {{time}}, {{therapist_name}}",
    updatedAt: "2025-11-03",
    updatedBy: "Therapy Dept",
  },
  "25": {
    id: "25",
    useCase: { value: "emergency_alert", label: "Emergency Alert" },
    status: { value: "active", label: "Active" },
    subject: "Important Alert: {{alert_title}}",
    body: "<p>Dear {{patient_name}},</p><p>{{alert_message}}</p><p>Please contact {{contact_number}} immediately if you need assistance.</p>",
    placeholders: "{{patient_name}}, {{alert_title}}, {{alert_message}}, {{contact_number}}",
    updatedAt: "2025-11-03",
    updatedBy: "Admin",
  },
};

export const EmailUseCases = [
  { value: "user_signup", label: "User Signup" },
  { value: "password_reset", label: "Password Reset" },
  { value: "newsletter", label: "Newsletter" },
  { value: "custom", label: "Custom" },
];

export const EmailStatuses = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "archived", label: "Archived" },
];

export class EmailTemplateService {
  async fetchTemplates(): Promise<EmailTemplate[]> {
    await new Promise((res) => setTimeout(res, 400));
    return Object.values(MOCK_EMAIL_TEMPLATES);
  }

  async getEmailTemplate(id: string): Promise<EmailTemplate> {
    await new Promise((res) => setTimeout(res, 300));
    const template = MOCK_EMAIL_TEMPLATES[id];
    if (!template) throw new Error(`Email template with id ${id} not found`);
    return template;
  }

  async createEmailTemplate(data: EmailTemplate) {
    await new Promise((res) => setTimeout(res, 300));
    const id = String(Math.floor(Math.random() * 1000));
    MOCK_EMAIL_TEMPLATES[id] = { ...data, id, createdAt: new Date().toISOString() };
    return MOCK_EMAIL_TEMPLATES[id];
  }

  async updateEmailTemplate(id: string, data: EmailTemplate) {
    await new Promise((res) => setTimeout(res, 300));
    MOCK_EMAIL_TEMPLATES[id] = { ...data, id, updatedAt: new Date().toISOString() };
    return MOCK_EMAIL_TEMPLATES[id];
  }

  async deleteEmailTemplate(id: string) {
    await new Promise((res) => setTimeout(res, 200));
    delete MOCK_EMAIL_TEMPLATES[id];
    return { success: true };
  }

  async checkUseCaseExists(useCase: string): Promise<boolean> {
    await new Promise((res) => setTimeout(res, 200));
    return Object.values(MOCK_EMAIL_TEMPLATES).some(
      (t) => t.useCase.value.toLowerCase() === useCase.toLowerCase()
    );
  }

  async fetchUseCases() {
    await new Promise((res) => setTimeout(res, 200));
    return EmailUseCases;
  }

  async fetchStatuses() {
    await new Promise((res) => setTimeout(res, 200));
    return EmailStatuses;
  }
}
