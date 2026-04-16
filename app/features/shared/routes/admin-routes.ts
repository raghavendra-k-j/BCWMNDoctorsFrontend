//#region Dashboard & Common Routes
export const adminHomeRoute = "/admin/dashboard";
//#endregion

//#region Staff and Role Management Routes
export const adminStaffsListRoute = "/admin/staffs";
export const adminDoctorListRoute = "/admin/doctors";
export const adminStaffDetailsRoute = "/admin/staffs/:staffId";
export const adminStaffDetailsProfileRoute = "/admin/staffs/:staffId/profile";
export const adminStaffDetailsAvailabilityRoute = "/admin/staffs/:staffId/availability";
export const adminStaffDetailsUnavailabilityRoute = "/admin/staffs/:staffId/unavailability";
export const adminCreateStaffRoute = "/admin/staffs/new";
export const adminCreateDoctorRoute = "/admin/doctors/new";
export const adminRolesListRoute = "/admin/roles";
export const adminMyProfileRoute = "/admin/my-profile";
export const adminMyProfileProfileRoute = "/admin/my-profile/profile";
//#endregion

//#region Appointment Routes
export const adminNewAppointmentRoute = "/admin/new-appointment";
export const adminAppointmentsListRoute = "/admin/appointments";
export const adminAppointmentsCalendarRoute = "/admin/calendar";
export const adminAppointmentDetailsRoute = "/admin/appointments/:apptId";
export const buildAppointmentDetailsRoute = (apptId: string) => `/admin/appointments/${apptId}`;
export const adminAppointmentReportUploadRoute = "/admin/patient-report-upload/:apptId";
//#endregion

//#region Patient Management Routes
export const adminPatientsListRoute = "/admin/patients";
export const adminNewPatientRoute = "/admin/new-patient";
export const adminPatientDetailsRoute = "/admin/patients/:patientId";
export const adminPatientDetailsProfileRoute = "/admin/patients/:patientId/profile";
export const buildPatientDetailsProfileRoute = (patientId: string) => `/admin/patients/${patientId}/profile`;
export const adminPatientDetailsOverviewRoute = "/admin/patients/:patientId/overview";
//#endregion

//#region Patient Clinical History Routes
export const adminPatientDetailsObstetricHistoryRoute = "/admin/patients/:patientId/obstetric-history";
export const adminPatientDetailsMedicalHistoryRoute = "/admin/patients/:patientId/medical-history";
export const adminPatientDetailsCurrentPregnancyRoute = "/admin/patients/:patientId/current-pregnancy";
export const adminPatientMedicalHistorynewRoute = "/admin/patients/:patientId/medical-history-2";
export const adminPatientMedicalHistory3Route = "/admin/patients/:patientId/medical-history-3";
export const adminPatientMedicalHistory3PastHistoryRoute = "/admin/patients/:patientId/medical-history-3/past-history";
export const adminPatientMedicalHistory3PersonalHistoryRoute = "/admin/patients/:patientId/medical-history-3/personal-history";
export const adminPatientDetailsAddPregnancyRoute = "/admin/patients/:patientId/add-pregnancy";
export const adminPatientDetailsAncVisitsRoute = "/admin/patients/:patientId/anc-visits";
//#endregion

//#region Patient Investigations & Lab Routes
export const adminPatientDetailsInvestigationsRoute = "/admin/patients/:patientId/investigations";
export const adminPatientLabRecordsRoute = "/admin/patients/:patientId/medical-records";
//#endregion

//#region Consultation Routes
export const adminPatientDetailsConsultationFormRoute = "/admin/patients/:patientId/consultation-form";
export const adminPatientDetailsConsultationFormAddRoute = "/admin/patients/:patientId/consultation-form/add";
export const adminPatientDetailsConsultationFormEditRoute = "/admin/patients/:patientId/consultation-form/edit/:consultationId";

export const buildConsultationFormRoute = (patientId: number | string) =>
  `/admin/patients/${patientId}/consultation-form`;

export const buildConsultationFormAddRoute = (patientId: number | string) =>
  `/admin/patients/${patientId}/consultation-form/add`;

export const buildConsultationFormEditRoute = (patientId: number | string, consultationId: string) =>
  `/admin/patients/${patientId}/consultation-form/edit/${consultationId}`;
//#endregion

//#region Gynecology Records Routes
export const adminPatientDetailsGynecologyRecordsRoute = "/admin/patients/:patientId/gynecology-records";
export const adminPatientDetailsGynecologyRecordsAddRoute = "/admin/patients/:patientId/gynecology-records/add";
export const adminPatientDetailsGynecologyRecordsEditRoute = "/admin/patients/:patientId/gynecology-records/edit/:visitId";

export const buildGynecologyRecordsRoute = (patientId: number | string) =>
  `/admin/patients/${patientId}/gynecology-records`;

export const buildGynecologyRecordsAddRoute = (patientId: number | string) =>
  `/admin/patients/${patientId}/gynecology-records/add`;

export const buildGynecologyRecordsEditRoute = (patientId: number | string, visitId: string) =>
  `/admin/patients/${patientId}/gynecology-records/edit/${visitId}`;
//#endregion

//#region General Settings Routes
export const adminSettingsGeneralRoute = "/admin/settings/general";
export const adminSettingsConsultationHoursRoute = "/admin/facility-unavailability"; // Note: This seems to duplicate adminFacilityUnavailabilityRoute below, but keeping as is for now
//#endregion

//#region Notification Settings Routes
export const adminSettingsNotificationTemplatesRoute = "/admin/settings/notification-templates";
export const adminSettingsNotificationSettingsGeneralRoute = "/admin/notification-settings/general";
export const adminSettingsNotificationSettingsEmailRoute = "/admin/notification-settings/email";
export const adminSettingsNotificationSettingsSMSRoute = "/admin/notification-settings/sms";
export const adminSettingsNotificationSettingsWhatsappRoute = "/admin/notification-settings/whatsapp";

// Email
export const adminNotificationsEmailTemplatesRoute = "/admin/notification-settings/email/templates";
export const adminNotificationsEmailTemplatesNewRoute = "/admin/notification-settings/email/templates/new";
export const adminNotificationsEmailTemplatesEditRoute = "/admin/notification-settings/email/templates/:templateId";

// Whatsapp
export const adminNotificationswhattsappTemplatesRoute = "/admin/notification-settings/whatsapp/templates";
export const adminNotificationsWhatsappTemplatesNewRoute = "/admin/notification-settings/whatsapp/templates/new";
export const adminNotificationsWhatsappTemplatesEditRoute = "/admin/notification-settings/whatsapp/templates/:templateId";

// SMS
export const adminNotificationsmsConigRoute = "/admin/notification-settings/sms/configuration";
export const adminNotificationSmsTemplatesRoute = "/admin/notification-settings/sms/templates";
export const adminNotificationSmsTemplatesNewRoute = "/admin/notification-settings/sms/templates/new";
export const adminNotificationsSmsTemplatesEditRoute = "/admin/notification-settings/sms/templates/:templateId";
//#endregion

//#region Master Data Routes
//Code Review: COMPLETED
export const adminMasterMedicalHistoryRoute = "/admin/master-data/medical-history";
//#endregion

//#region Facility, Branch, Configuration, Settings Routes
//Code Review: COMPLETED
export const adminFacilityListRoute = "/admin/facilities";
export const adminFacilityCreateRoute = "/admin/facilities/new";
export const adminFacilityEditRoute = "/admin/facilities/:facilityId/edit";

export const adminBranchListRoute = "/admin/branches";
export const adminBranchCreateRoute = "/admin/branches/new";
export const adminBranchEditRoute = "/admin/branches/:branchId/edit";

export const adminFacilityBranchListRoute = "/admin/facilities/:facilityId/branches";
export const adminFacilityBranchCreateRoute = "/admin/facilities/:facilityId/branches/new";
export const adminFacilityBranchEditRoute = "/admin/facilities/:facilityId/branches/:branchId/edit";

export const adminConfigurationsRoute = "/admin/configurations";
export const adminFacilitySettingsRoute = "/admin/facility-settings";

export const adminFacilityUnavailabilityRoute = "/admin/facility-unavailability";
//#endregion