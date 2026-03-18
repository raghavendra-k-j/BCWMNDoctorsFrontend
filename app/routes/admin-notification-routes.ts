import { route } from "@react-router/dev/routes";

export const adminNotificationRoutes = [
  // Email Configuration & Templates
  route(
    "notification-settings/email/configuration",
    "./features/admin/email-config-settings/page.tsx",
    { id: "admin-notify-email-config" },
  ),
  route(
    "notification-settings/email/templates",
    "./features/admin/email-templates/page.tsx",
    { id: "admin-notify-email-templates" },
  ),
  route(
    "notification-settings/email/templates/new",
    "./features/admin/email-templates/email-template-create.tsx",
    { id: "admin-notify-email-templates-new" },
  ),
  route(
    "notification-settings/email/templates/:templateId",
    "./features/admin/email-templates/email-template-edit.tsx",
    { id: "admin-notify-email-templates-edit" },
  ),

  // WhatsApp Configuration & Templates
  route(
    "notification-settings/whatsapp/configuration",
    "./features/admin/whatsapp-config-settings/page.tsx",
    { id: "admin-notify-whatsapp-config" },
  ),
  route(
    "notification-settings/whatsapp/templates",
    "./features/admin/whatsapp-templates/page.tsx",
    { id: "admin-notify-whatsapp-templates" },
  ),
  route(
    "notification-settings/whatsapp/templates/new",
    "./features/admin/whatsapp-templates/whatsapp-message-create.tsx",
    { id: "admin-notify-whatsapp-templates-new" },
  ),
  route(
    "notification-settings/whatsapp/templates/:templateId",
    "./features/admin/whatsapp-templates/whatsapp-message-edit.tsx",
    { id: "admin-notify-whatsapp-templates-edit" },
  ),

  // SMS Configuration & Templates
  route(
    "notification-settings/sms/configuration",
    "./features/admin/sms-config-setting/page.tsx",
    { id: "admin-notify-sms-config" },
  ),
  route(
    "notification-settings/sms/templates",
    "./features/admin/sms-templates/page.tsx",
    { id: "admin-notify-sms-templates" },
  ),
  route(
    "notification-settings/sms/templates/new",
    "./features/admin/sms-templates/sms-template-create.tsx",
    { id: "admin-notify-sms-templates-new" },
  ),
  route(
    "notification-settings/sms/templates/:templateId",
    "./features/admin/sms-templates/sms-template-edit.tsx",
    { id: "admin-notify-sms-templates-edit" },
  ),

  // Notification Usecases
  route(
    "notifications-settings/usecase-list",
    "./features/admin/notifications_list/page.tsx",
    { id: "admin-notify-usecases" },
  ),
];
