import type { SmsTemplate } from "../models/sms-template";

// ✅ Mock database
const MOCK_SMS_TEMPLATES: Record<string, SmsTemplate> = {
  "1": {
    id: "1",
    useCase: { value: "appointment_reminder", label: "Appointment Reminder" },
    status: { value: "active", label: "Active" },
    message: "Reminder: Your appointment with {{doctor_name}} is scheduled for {{date}} at {{time}}.",
    variables: "{{doctor_name}}, {{date}}, {{time}}",
    updatedAt: "2025-10-10",
  },
  "2": {
    id: "2",
    useCase: { value: "payment_confirmation", label: "Payment Confirmation" },
    status: { value: "inactive", label: "Inactive" },
    message: "Hi {{user_name}}, we’ve received your payment of {{amount}} successfully.",
    variables: "{{user_name}}, {{amount}}",
    updatedAt: "2025-10-14",
  },
  "3": {
    id: "3",
    useCase: { value: "user_signup", label: "User Signup" },
    status: { value: "active", label: "Active" },
    message: "Welcome to our service, {{user_name}}! Your account has been created.",
    variables: "{{user_name}}",
    updatedAt: "2025-10-15",
  },
  "4": {
    id: "4",
    useCase: { value: "password_reset", label: "Password Reset" },
    status: { value: "active", label: "Active" },
    message: "Reset your password here: {{reset_link}}",
    variables: "{{reset_link}}",
    updatedAt: "2025-10-16",
  },
  "5": {
    id: "5",
    useCase: { value: "account_verification", label: "Account Verification" },
    status: { value: "active", label: "Active" },
    message: "Use code {{otp}} to verify your account. Expires in 10 minutes.",
    variables: "{{otp}}",
    updatedAt: "2025-10-16",
  },
  "6": {
    id: "6",
    useCase: { value: "order_confirmation", label: "Order Confirmation" },
    status: { value: "active", label: "Active" },
    message: "Hi {{user_name}}, your order #{{order_id}} has been confirmed.",
    variables: "{{user_name}}, {{order_id}}",
    updatedAt: "2025-10-17",
  },
  "7": {
    id: "7",
    useCase: { value: "order_shipped", label: "Order Shipped" },
    status: { value: "active", label: "Active" },
    message: "Good news, {{user_name}}! Your order #{{order_id}} has been shipped.",
    variables: "{{user_name}}, {{order_id}}",
    updatedAt: "2025-10-17",
  },
  "8": {
    id: "8",
    useCase: { value: "order_delivered", label: "Order Delivered" },
    status: { value: "active", label: "Active" },
    message: "Hi {{user_name}}, your order #{{order_id}} was delivered successfully.",
    variables: "{{user_name}}, {{order_id}}",
    updatedAt: "2025-10-18",
  },
  "9": {
    id: "9",
    useCase: { value: "payment_failed", label: "Payment Failed" },
    status: { value: "inactive", label: "Inactive" },
    message: "Dear {{user_name}}, your payment of {{amount}} could not be processed.",
    variables: "{{user_name}}, {{amount}}",
    updatedAt: "2025-10-18",
  },
  "10": {
    id: "10",
    useCase: { value: "subscription_renewed", label: "Subscription Renewed" },
    status: { value: "active", label: "Active" },
    message: "Hi {{user_name}}, your subscription has been renewed successfully.",
    variables: "{{user_name}}",
    updatedAt: "2025-10-19",
  },
  "11": {
    id: "11",
    useCase: { value: "subscription_expired", label: "Subscription Expired" },
    status: { value: "inactive", label: "Inactive" },
    message: "Hello {{user_name}}, your subscription expired on {{expiry_date}}.",
    variables: "{{user_name}}, {{expiry_date}}",
    updatedAt: "2025-10-19",
  },
  "12": {
    id: "12",
    useCase: { value: "promo_offer", label: "Promotional Offer" },
    status: { value: "active", label: "Active" },
    message: "Hi {{user_name}}, enjoy {{discount}}% off on your next purchase!",
    variables: "{{user_name}}, {{discount}}",
    updatedAt: "2025-10-20",
  },
  "13": {
    id: "13",
    useCase: { value: "feedback_request", label: "Feedback Request" },
    status: { value: "active", label: "Active" },
    message: "Hi {{user_name}}, please take a moment to share your feedback: {{link}}",
    variables: "{{user_name}}, {{link}}",
    updatedAt: "2025-10-20",
  },
  "14": {
    id: "14",
    useCase: { value: "account_deactivation", label: "Account Deactivation" },
    status: { value: "active", label: "Active" },
    message: "Your account has been deactivated. Contact support if this wasn’t you.",
    variables: "",
    updatedAt: "2025-10-21",
  },
  "15": {
    id: "15",
    useCase: { value: "account_reactivation", label: "Account Reactivation" },
    status: { value: "active", label: "Active" },
    message: "Welcome back, {{user_name}}! Your account is now active again.",
    variables: "{{user_name}}",
    updatedAt: "2025-10-21",
  },
  "16": {
    id: "16",
    useCase: { value: "security_alert", label: "Security Alert" },
    status: { value: "active", label: "Active" },
    message: "Security alert: We detected a login from {{location}}.",
    variables: "{{location}}",
    updatedAt: "2025-10-22",
  },
  "17": {
    id: "17",
    useCase: { value: "two_factor_code", label: "Two-Factor Authentication" },
    status: { value: "active", label: "Active" },
    message: "Use code {{otp}} to complete your login. This code expires in 5 minutes.",
    variables: "{{otp}}",
    updatedAt: "2025-10-22",
  },
  "18": {
    id: "18",
    useCase: { value: "delivery_update", label: "Delivery Update" },
    status: { value: "active", label: "Active" },
    message: "Your delivery #{{order_id}} is out for delivery and will arrive by {{time}}.",
    variables: "{{order_id}}, {{time}}",
    updatedAt: "2025-10-23",
  },
  "19": {
    id: "19",
    useCase: { value: "new_message", label: "New Message Notification" },
    status: { value: "active", label: "Active" },
    message: "You have a new message from {{sender_name}}.",
    variables: "{{sender_name}}",
    updatedAt: "2025-10-23",
  },
  "20": {
    id: "20",
    useCase: { value: "system_maintenance", label: "System Maintenance Notice" },
    status: { value: "active", label: "Active" },
    message: "Scheduled maintenance on {{date}}. Services may be unavailable temporarily.",
    variables: "{{date}}",
    updatedAt: "2025-10-24",
  },
  "21": {
    id: "21",
    useCase: { value: "event_invite", label: "Event Invitation" },
    status: { value: "active", label: "Active" },
    message: "Hi {{user_name}}, you’re invited to {{event_name}} on {{event_date}}.",
    variables: "{{user_name}}, {{event_name}}, {{event_date}}",
    updatedAt: "2025-10-24",
  },
  "22": {
    id: "22",
    useCase: { value: "referral_bonus", label: "Referral Bonus Earned" },
    status: { value: "active", label: "Active" },
    message: "Congrats {{user_name}}! You’ve earned {{bonus_amount}} referral credit.",
    variables: "{{user_name}}, {{bonus_amount}}",
    updatedAt: "2025-10-25",
  },
  "23": {
    id: "23",
    useCase: { value: "welcome_message", label: "Welcome Message" },
    status: { value: "active", label: "Active" },
    message: "Welcome aboard, {{user_name}}! We’re glad to have you with us.",
    variables: "{{user_name}}",
    updatedAt: "2025-10-25",
  },
  "24": {
    id: "24",
    useCase: { value: "appointment_cancellation", label: "Appointment Cancellation" },
    status: { value: "inactive", label: "Inactive" },
    message: "Dear {{user_name}}, your appointment on {{date}} has been cancelled.",
    variables: "{{user_name}}, {{date}}",
    updatedAt: "2025-10-26",
  },
  "25": {
    id: "25",
    useCase: { value: "birthday_greeting", label: "Birthday Greeting" },
    status: { value: "active", label: "Active" },
    message: "Happy Birthday, {{user_name}}! Wishing you a wonderful year ahead 🎉",
    variables: "{{user_name}}",
    updatedAt: "2025-10-26",
  },
};

// ✅ Static lists inside service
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
