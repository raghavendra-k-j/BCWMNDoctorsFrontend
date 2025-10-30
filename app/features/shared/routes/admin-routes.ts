export const adminHomeRoute = "/admin/home";
export const adminMyProfileRoute = "/admin/my-profile";
export const adminDoctorCalenderRoute = "/admin/my-calendar";

export const adminUsersListRoute = "/admin/users";
export const adminDoctorsListRoute = "/admin/users?role_type=doctor";
export const adminUserDetailsRoute = "/admin/users/:userId";
export const adminUserDetailProfileRoute = "/admin/users/:userId/profile";
export const adminUserDetailConsulationTimeRoute = "/admin/users/:userId/consultation-time";
export const adminUserDetailConsulationOnlineRoute = "/admin/users/:userId/online-hours";
export const adminUserDetailConsulationOfflineRoute = "/admin/users/:userId/offline-hours";
export const adminUserDetailCalenderRoute = "/admin/users/:userId/calendar";


export const adminRolesListRoute = "/admin/roles";
export const adminSettingsRoute = "/admin/settings";

export const adminSettingsGeneralRoute = "/admin/settings/general";
export const adminSettingsConsultationHoursRoute = "/admin/facility-unavailability";
export const adminSettingsNotificationTemplatesRoute = "/admin/settings/notification-templates";
export const adminSettingsNotificationSettingsRoute = "/admin/notification-settings";


export const adminSettingsNotificationSettingsGeneralRoute = "/admin/notification-settings/general";
export const adminSettingsNotificationSettingsEmailRoute = "/admin/notification-settings/email";
export const adminSettingsNotificationSettingsSMSRoute = "/admin/notification-settings/sms";
export const adminSettingsNotificationSettingsWhatsappRoute = "/admin/notification-settings/whatsapp";

export const adminAppointmentsListRoute = "/admin/appointments";
export const adminAppointmentDetailsRoute = "/admin/appointments/:appointmentId";
export const adminAppointmentDetailsOverviewRoute = "/admin/appointments/:appointmentId/overview";
export const adminAppointmentDetailsPaymentsRoute = "/admin/appointments/:appointmentId/payments";
export const adminAppointmentDetailsNotificationsRoute = "/admin/appointments/:appointmentId/notifications";
export const adminNewAppointmentRoute = "/admin/new-appointment";

export const adminPatientsListRoute = "/admin/patients";
export const adminNewPatientRoute = "/admin/new-patient";
export const adminUpsertPatientRoute = "/admin/:patientId/profile";

export const adminMyAppointmentsRoute = "/admin/my-appointments";

export const adminNotificationsEmailConfigRoute = "/admin/notification-settings/email/configuration";
export const adminNotificationsEmailTemplatesRoute = "/admin/notification-settings/email/templates";
export const adminNotificationsEmailTemplatesNewRoute = "/admin/notification-settings/email/templates/new";
export const adminNotificationsEmailTemplatesEditRoute = "/admin/notification-settings/email/templates/:templateId";

export const adminNotificationswhattsappConfigRoute = "/admin/notification-settings/whatsapp/configuration";
export const adminNotificationswhattsappTemplatesRoute = "/admin/notification-settings/whatsapp/templates";
export const adminNotificationsWhatsappTemplatesNewRoute = "/admin/notification-settings/whatsapp/templates/new";
export const adminNotificationsWhatsappTemplatesEditRoute = "/admin/notification-settings/whatsapp/templates/:templateId";

export const adminNotificationsmsConfigRoute = "/admin/notification-settings/sms/configuration";
export const adminNotificationSmsTemplatesRoute = "/admin/notification-settings/sms/templates";
export const adminNotificationSmsTemplatesNewRoute = "/admin/notification-settings/sms/templates/new";
export const adminNotificationsSmsTemplatesEditRoute = "/admin/notification-settings/sms/templates/:templateId";

export const adminInventoryListRoute = "/admin/notifications-settings/usecase-list";