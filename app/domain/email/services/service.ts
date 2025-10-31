import type { EmailTemplate } from "../models/model";

// ✅ Mock "database"
const MOCK_EMAIL_TEMPLATES: Record<string, EmailTemplate> = {
  "1": {
    id: "1",
    useCase: { value: "user_signup", label: "User Signup" },
    status: { value: "active", label: "Active" },
    subject: "Welcome, {{user_name}}!",
    body: "<p>Hi {{user_name}},</p><p>Welcome to our platform!</p>",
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
  "3": {
    id: "3",
    useCase: { value: "newsletter", label: "Newsletter" },
    status: { value: "active", label: "Active" },
    subject: "This Week’s Updates and News",
    body: "<p>Hello {{user_name}},</p><p>Here’s what’s new this week...</p>",
    placeholders: "{{user_name}}",
    updatedAt: "2025-10-20",
    updatedBy: "Emily",
  },
  "4": {
    id: "4",
    useCase: { value: "appointment_created", label: "Appointment Created" },
    status: { value: "active", label: "Active" },
    subject: "Your Appointment Has Been Scheduled",
    body: "<p>Dear {{user_name}},</p><p>Your appointment is confirmed for {{appointment_date}}.</p>",
    placeholders: "{{user_name}}, {{appointment_date}}",
    updatedAt: "2025-10-21",
    updatedBy: "Admin",
  },
  "5": {
    id: "5",
    useCase: { value: "appointment_reminder", label: "Appointment Reminder" },
    status: { value: "active", label: "Active" },
    subject: "Reminder: Upcoming Appointment on {{appointment_date}}",
    body: "<p>Hi {{user_name}},</p><p>This is a reminder for your appointment on {{appointment_date}}.</p>",
    placeholders: "{{user_name}}, {{appointment_date}}",
    updatedAt: "2025-10-21",
    updatedBy: "Admin",
  },
  "6": {
    id: "6",
    useCase: { value: "payment_successful", label: "Payment Successful" },
    status: { value: "active", label: "Active" },
    subject: "Payment Received - Thank You!",
    body: "<p>Hi {{user_name}},</p><p>We’ve received your payment of {{amount}} successfully.</p>",
    placeholders: "{{user_name}}, {{amount}}",
    updatedAt: "2025-10-22",
    updatedBy: "Liam",
  },
  "7": {
    id: "7",
    useCase: { value: "payment_failed", label: "Payment Failed" },
    status: { value: "inactive", label: "Inactive" },
    subject: "Payment Attempt Unsuccessful",
    body: "<p>Hi {{user_name}},</p><p>Your payment of {{amount}} could not be processed.</p>",
    placeholders: "{{user_name}}, {{amount}}",
    updatedAt: "2025-10-22",
    updatedBy: "Liam",
  },
  "8": {
    id: "8",
    useCase: { value: "account_deactivation", label: "Account Deactivation" },
    status: { value: "active", label: "Active" },
    subject: "Your Account Has Been Deactivated",
    body: "<p>Hello {{user_name}},</p><p>Your account was deactivated on {{date}}.</p>",
    placeholders: "{{user_name}}, {{date}}",
    updatedAt: "2025-10-23",
    updatedBy: "Sara",
  },
  "9": {
    id: "9",
    useCase: { value: "account_reactivation", label: "Account Reactivation" },
    status: { value: "active", label: "Active" },
    subject: "Your Account Has Been Reactivated",
    body: "<p>Welcome back, {{user_name}}!</p><p>Your account is active again.</p>",
    placeholders: "{{user_name}}",
    updatedAt: "2025-10-23",
    updatedBy: "Sara",
  },
  "10": {
    id: "10",
    useCase: { value: "feedback_request", label: "Feedback Request" },
    status: { value: "active", label: "Active" },
    subject: "We Value Your Feedback!",
    body: "<p>Dear {{user_name}},</p><p>Please share your experience with us.</p>",
    placeholders: "{{user_name}}",
    updatedAt: "2025-10-24",
    updatedBy: "Admin",
  },
  "11": {
    id: "11",
    useCase: { value: "order_confirmation", label: "Order Confirmation" },
    status: { value: "active", label: "Active" },
    subject: "Your Order #{{order_id}} Has Been Confirmed",
    body: "<p>Thank you {{user_name}} for your order!</p><p>Order ID: {{order_id}}</p>",
    placeholders: "{{user_name}}, {{order_id}}",
    updatedAt: "2025-10-25",
    updatedBy: "Admin",
  },
  "12": {
    id: "12",
    useCase: { value: "order_shipped", label: "Order Shipped" },
    status: { value: "active", label: "Active" },
    subject: "Your Order #{{order_id}} Has Shipped",
    body: "<p>Hi {{user_name}},</p><p>Your order #{{order_id}} is on its way!</p>",
    placeholders: "{{user_name}}, {{order_id}}",
    updatedAt: "2025-10-25",
    updatedBy: "Admin",
  },
  "13": {
    id: "13",
    useCase: { value: "order_delivered", label: "Order Delivered" },
    status: { value: "active", label: "Active" },
    subject: "Order #{{order_id}} Delivered Successfully",
    body: "<p>Hello {{user_name}},</p><p>Your order has been delivered. Enjoy!</p>",
    placeholders: "{{user_name}}, {{order_id}}",
    updatedAt: "2025-10-25",
    updatedBy: "Admin",
  },
  "14": {
    id: "14",
    useCase: { value: "invoice_generated", label: "Invoice Generated" },
    status: { value: "active", label: "Active" },
    subject: "Invoice for Your Order #{{order_id}}",
    body: "<p>Dear {{user_name}},</p><p>Your invoice for order #{{order_id}} is attached.</p>",
    placeholders: "{{user_name}}, {{order_id}}",
    updatedAt: "2025-10-26",
    updatedBy: "Eva",
  },
  "15": {
    id: "15",
    useCase: { value: "promo_offer", label: "Promotional Offer" },
    status: { value: "active", label: "Active" },
    subject: "Exclusive Offer Just for You, {{user_name}}!",
    body: "<p>Hi {{user_name}},</p><p>Enjoy {{discount}}% off your next purchase!</p>",
    placeholders: "{{user_name}}, {{discount}}",
    updatedAt: "2025-10-27",
    updatedBy: "Marketing",
  },
  "16": {
    id: "16",
    useCase: { value: "subscription_expired", label: "Subscription Expired" },
    status: { value: "inactive", label: "Inactive" },
    subject: "Your Subscription Has Expired",
    body: "<p>Hi {{user_name}},</p><p>Your subscription expired on {{expiry_date}}.</p>",
    placeholders: "{{user_name}}, {{expiry_date}}",
    updatedAt: "2025-10-27",
    updatedBy: "Support",
  },
  "17": {
    id: "17",
    useCase: { value: "subscription_renewed", label: "Subscription Renewed" },
    status: { value: "active", label: "Active" },
    subject: "Thank You for Renewing!",
    body: "<p>Hi {{user_name}},</p><p>Your subscription has been renewed successfully.</p>",
    placeholders: "{{user_name}}",
    updatedAt: "2025-10-27",
    updatedBy: "Support",
  },
  "18": {
    id: "18",
    useCase: { value: "referral_bonus", label: "Referral Bonus" },
    status: { value: "active", label: "Active" },
    subject: "You’ve Earned a Referral Bonus!",
    body: "<p>Hi {{user_name}},</p><p>You earned {{bonus_amount}} for referring a friend.</p>",
    placeholders: "{{user_name}}, {{bonus_amount}}",
    updatedAt: "2025-10-28",
    updatedBy: "Rewards",
  },
  "19": {
    id: "19",
    useCase: { value: "security_alert", label: "Security Alert" },
    status: { value: "active", label: "Active" },
    subject: "Security Alert: New Login Detected",
    body: "<p>Hi {{user_name}},</p><p>We detected a login from {{location}}.</p>",
    placeholders: "{{user_name}}, {{location}}",
    updatedAt: "2025-10-28",
    updatedBy: "Security",
  },
  "20": {
    id: "20",
    useCase: { value: "password_changed", label: "Password Changed" },
    status: { value: "active", label: "Active" },
    subject: "Your Password Has Been Updated",
    body: "<p>Hi {{user_name}},</p><p>Your password was successfully updated.</p>",
    placeholders: "{{user_name}}",
    updatedAt: "2025-10-29",
    updatedBy: "Admin",
  },
  "21": {
    id: "21",
    useCase: { value: "email_verification", label: "Email Verification" },
    status: { value: "active", label: "Active" },
    subject: "Verify Your Email Address",
    body: "<p>Hi {{user_name}},</p><p>Please verify your email using this link: {{verification_link}}</p>",
    placeholders: "{{user_name}}, {{verification_link}}",
    updatedAt: "2025-10-29",
    updatedBy: "Admin",
  },
  "22": {
    id: "22",
    useCase: { value: "order_cancellation", label: "Order Cancellation" },
    status: { value: "inactive", label: "Inactive" },
    subject: "Your Order #{{order_id}} Has Been Cancelled",
    body: "<p>Hi {{user_name}},</p><p>Your order was cancelled as per your request.</p>",
    placeholders: "{{user_name}}, {{order_id}}",
    updatedAt: "2025-10-29",
    updatedBy: "Support",
  },
  "23": {
    id: "23",
    useCase: { value: "system_maintenance", label: "System Maintenance Notice" },
    status: { value: "active", label: "Active" },
    subject: "Scheduled Maintenance on {{date}}",
    body: "<p>Dear {{user_name}},</p><p>Our system will be down for maintenance on {{date}}.</p>",
    placeholders: "{{user_name}}, {{date}}",
    updatedAt: "2025-10-30",
    updatedBy: "TechOps",
  },
  "24": {
    id: "24",
    useCase: { value: "new_message", label: "New Message Notification" },
    status: { value: "active", label: "Active" },
    subject: "You Have a New Message from {{sender_name}}",
    body: "<p>Hi {{user_name}},</p><p>{{sender_name}} sent you a message.</p>",
    placeholders: "{{user_name}}, {{sender_name}}",
    updatedAt: "2025-10-30",
    updatedBy: "Admin",
  },
  "25": {
    id: "25",
    useCase: { value: "welcome_back", label: "Welcome Back" },
    status: { value: "active", label: "Active" },
    subject: "Welcome Back, {{user_name}}!",
    body: "<p>We’ve missed you, {{user_name}}. Here’s what’s new since your last visit!</p>",
    placeholders: "{{user_name}}",
    updatedAt: "2025-10-30",
    updatedBy: "Marketing",
  },
};

// ✅ Static lists inside service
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
