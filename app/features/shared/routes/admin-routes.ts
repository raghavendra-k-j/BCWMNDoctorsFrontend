export const adminHomeRoute = "/admin/dashboard";
export const adminMyProfileRoute = "/admin/my-profile";
export const adminDoctorCalenderRoute = "/admin/my-calendar";

// Staff List Routes
export const adminStaffsListRoute = "/admin/staffs";
export const adminDoctorListRoute = "/admin/doctors";
export const adminStaffDetailsRoute = "/admin/staffs/:staffId";
export const adminStaffDetailsProfileRoute = "/admin/staffs/:staffId/profile";
export const adminStaffDetailsAvailabilityRoute = "/admin/staffs/:staffId/availability";
export const adminStaffDetailsUnavailabilityRoute = "/admin/staffs/:staffId/unavailability";
export const adminStaffDetailsFeesRoute = "/admin/staffs/:staffId/fees";
export const adminCreateStaffRoute = "/admin/staffs/new";
export const adminCreateDoctorRoute = "/admin/doctors/new";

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

//#region Appointments Routes
export const adminNewAppointmentRoute = "/admin/new-appointment";
export const adminAppointmentsListRoute = "/admin/appointments";
export const adminAppointmentsCalendarRoute = "/admin/calendar";
export const adminAppointmentDetailsRoute = "/admin/appointments/:apptId";
//#endregion

export const adminPatientsListRoute = "/admin/patients";
export const adminNewPatientRoute = "/admin/new-patient";
export const adminUpsertPatientRoute = "/admin/:patientId/profile";

export const adminPatientDetailsRoute = "/admin/patients/:patientId";
export const adminPatientDetailsOverviewRoute = "/admin/patients/:patientId/overview";
export const adminPatientDetailsProfileRoute = "/admin/patients/:patientId/profile";
export const adminPatientDetailsObstetricHistoryRoute = "/admin/patients/:patientId/obstetric-history";
export const adminPatientDetailsMedicalHistoryRoute = "/admin/patients/:patientId/medical-history";
export const adminPatientDetailsCurrentPregnancyRoute = "/admin/patients/:patientId/current-pregnancy";
export const adminPatientMedicalHistorynewRoute = "/admin/patients/:patientId/medical-history-2";
export const adminPatientMedicalHistory3Route = "/admin/patients/:patientId/medical-history-3";
export const adminPatientMedicalHistory3PastHistoryRoute = "/admin/patients/:patientId/medical-history-3/past-history";
export const adminPatientMedicalHistory3PersonalHistoryRoute = "/admin/patients/:patientId/medical-history-3/personal-history";
// Add these route constants
export const adminPatientDetailsConsultationFormRoute = "/admin/patients/:patientId/consultation-form";
export const adminPatientDetailsConsultationFormAddRoute = "/admin/patients/:patientId/consultation-form/add";
export const adminPatientDetailsConsultationFormEditRoute = "/admin/patients/:patientId/consultation-form/edit/:consultationId";
export const adminPatientDetailsGynecologyRecordsRoute = "/admin/patients/:patientId/gynecology-records";
export const adminPatientDetailsGynecologyRecordsAddRoute = "/admin/patients/:patientId/gynecology-records/add";
export const adminPatientDetailsGynecologyRecordsEditRoute = "/admin/patients/:patientId/gynecology-records/edit/:visitId";

// Add these helper functions
export const buildGynecologyRecordsRoute = (patientId: number | string) =>
  `/admin/patients/${patientId}/gynecology-records`;

export const buildGynecologyRecordsAddRoute = (patientId: number | string) =>
  `/admin/patients/${patientId}/gynecology-records/add`;

export const buildGynecologyRecordsEditRoute = (patientId: number | string, visitId: string) =>
  `/admin/patients/${patientId}/gynecology-records/edit/${visitId}`;

// Patient Details - Additional Routes
export const adminPatientDetailsActionsRoute = "/admin/patients/:patientId/actions";
export const adminPatientDetailsAddPregnancyRoute = "/admin/patients/:patientId/add-pregnancy";
export const adminPatientDetailsGynecOverviewRoute = "/admin/patients/:patientId/gynecology-overview";
export const adminPatientDetailsAncVisitsRoute = "/admin/patients/:patientId/anc-visits";
export const adminPatientDetailsInvestigationsRoute = "/admin/patients/:patientId/investigations";
export const adminPatientLabRecordsRoute = "/admin/patients/:patientId/medical-records";


// Add these helper functions
export const buildConsultationFormRoute = (patientId: number | string) =>
  `/admin/patients/${patientId}/consultation-form`;

export const buildConsultationFormAddRoute = (patientId: number | string) =>
  `/admin/patients/${patientId}/consultation-form/add`;

export const buildConsultationFormEditRoute = (patientId: number | string, consultationId: string) =>
  `/admin/patients/${patientId}/consultation-form/edit/${consultationId}`;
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



//#region Master Data Routes
//Code Review: COMPLETED
export const adminMasterMedicalHistoryRoute = "/admin/master-data/medical-history";
//#endregion

//#region Facility Administration Routes
//Code Review: COMPLETED
export const adminConfigurationsRoute = "/admin/configurations";
export const adminFacilitySettingsRoute = "/admin/facility-settings";
export const adminFacilityUnavailabilityRoute = "/admin/facility-unavailability";
//#endregion

//#region Facility Management Routes
//Code Review: COMPLETED
export const adminFacilityListRoute = "/admin/facilities";
export const adminFacilityCreateRoute = "/admin/facilities/new";
export const adminFacilityEditRoute = "/admin/facilities/:facilityId/edit";
//#endregion

//#region Branch Management Routes (Global)
//Code Review: COMPLETED
export const adminBranchListRoute = "/admin/branches";
export const adminBranchCreateRoute = "/admin/branches/new";
export const adminBranchEditRoute = "/admin/branches/:branchId/edit";
//#endregion

//#region Branch Management Routes (Facility Context)
//Code Review: COMPLETED
export const adminFacilityBranchListRoute = "/admin/facilities/:facilityId/branches";
export const adminFacilityBranchCreateRoute = "/admin/facilities/:facilityId/branches/new";
export const adminFacilityBranchEditRoute = "/admin/facilities/:facilityId/branches/:branchId/edit";
//#endregion

