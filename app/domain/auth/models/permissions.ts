export class Permissions {

    //#region Patient Management Permissions
    //Code Review: COMPLETED
    static readonly PATIENT_VIEW = 'patient_view';
    static readonly PATIENT_CREATE = 'patient_create';
    static readonly PATIENT_EDIT = 'patient_edit';
    static readonly PATIENT_DEACTIVATE = 'patient_deactivate';
    static readonly PATIENT_OVERVIEW_VIEW = 'patient_overview_view';
    //#endregion

    //#region Current Obstetric Profile Management Permissions
    static readonly PATIENT_OBSTETRIC_PROFILE_VIEW = 'patient_obstetric_profile_view';
    static readonly PATIENT_OBSTETRIC_PROFILE_CREATE = 'patient_obstetric_profile_create';
    static readonly PATIENT_OBSTETRIC_PROFILE_EDIT = 'patient_obstetric_profile_edit';
    //#endregion

    //#region Gynae Visit Management Permissions
    static readonly GYNAE_VISIT_VIEW = 'gynae_visit_view';
    static readonly GYNAE_VISIT_CREATE = 'gynae_visit_create';
    static readonly GYNAE_VISIT_EDIT = 'gynae_visit_edit';
    static readonly GYNAE_VISIT_PRINT = 'gynae_visit_print';
    //#endregion

    //#region Maternal Care Management Permissions
    static readonly MATERNAL_CARE_VIEW = 'maternal_care_view';
    //#endregion

    //#region ANC/PNC Visit Management Permissions
    static readonly ANCPNC_VISIT_VIEW = 'ancpnc_visit_view';
    static readonly ANCPNC_VISIT_CREATE = 'ancpnc_visit_create';
    static readonly ANCPNC_VISIT_EDIT = 'ancpnc_visit_edit';
    static readonly ANCPNC_VISIT_PRINT = 'ancpnc_visit_print';
    //#endregion

    //#region Obstetric History Management Permissions
    static readonly OBSTETRIC_SUMMARY_VIEW = 'obstetric_summary_view';
    static readonly OBSTETRIC_SUMMARY_CREATE = 'obstetric_summary_create';
    static readonly OBSTETRIC_SUMMARY_EDIT = 'obstetric_summary_edit';

    static readonly OBSTETRIC_HISTORY_VIEW = 'obstetric_history_view';
    static readonly OBSTETRIC_HISTORY_CREATE = 'obstetric_history_create';
    static readonly OBSTETRIC_HISTORY_EDIT = 'obstetric_history_edit';
    //#endregion

    //#region Current Obstetric Medical History Management Permissions
    static readonly ANCPNC_MEDICAL_HISTORY_VIEW = 'ancpnc_medical_history_view';
    static readonly ANCPNC_MEDICAL_HISTORY_UPSERT = 'ancpnc_medical_history_upsert';
    //#endregion

    //#region Patient Medical Records Management Permissions
    static readonly PATIENT_MEDICAL_RECORDS_VIEW = 'patient_medical_records_view';
    static readonly PATIENT_MEDICAL_RECORDS_CREATE = 'patient_medical_records_create';
    static readonly PATIENT_MEDICAL_RECORDS_EDIT = 'patient_medical_records_edit';
    static readonly PATIENT_MEDICAL_RECORDS_DELETE = 'patient_medical_records_delete';
    //#endregion

    //#region Online Appointments Permissions
    //Code Review: COMPLETED
    static readonly ONLINE_APPOINTMENTS_VIEW = 'online_appointments_view';
    static readonly ONLINE_APPOINTMENTS_CREATE = 'online_appointments_create';
    static readonly ONLINE_APPOINTMENTS_RESCHEDULE = 'online_appointments_reschedule';
    static readonly ONLINE_APPOINTMENTS_CANCEL = 'online_appointments_cancel';
    static readonly ONLINE_APPOINTMENTS_COMPLETE = 'online_appointments_complete';
    static readonly ONLINE_APPOINTMENTS_MANAGE_EXPIRED = 'online_appointments_manage_expired';
    //#endregion

    //#region Staff Management Permissions
    //Code Review: COMPLETED
    static readonly STAFF_VIEW = 'staff_view';
    static readonly STAFF_CREATE = 'staff_create';
    static readonly STAFF_EDIT = 'staff_edit';
    static readonly STAFF_DEACTIVATE = 'staff_deactivate';
    //#endregion

    //#region Doctor Availability Permissions
    static readonly DOCTOR_AVAILABILITY_VIEW = 'doctor_availability_view';
    static readonly DOCTOR_AVAILABILITY_CREATE = 'doctor_availability_create';
    static readonly DOCTOR_AVAILABILITY_EDIT = 'doctor_availability_edit';
    static readonly DOCTOR_AVAILABILITY_DELETE = 'doctor_availability_delete';
    //#endregion

    //#region Doctor Unavailability Permissions
    static readonly DOCTOR_UNAVAILABILITY_VIEW = 'doctor_unavailability_view';
    static readonly DOCTOR_UNAVAILABILITY_CREATE = 'doctor_unavailability_create';
    static readonly DOCTOR_UNAVAILABILITY_EDIT = 'doctor_unavailability_edit';
    static readonly DOCTOR_UNAVAILABILITY_DELETE = 'doctor_unavailability_delete';
    //#endregion

    //#region Role Management Permissions
    //Code Review: COMPLETED
    static readonly ROLE_VIEW = 'role_view';
    static readonly ROLE_CREATE = 'role_create';
    static readonly ROLE_EDIT = 'role_edit';
    static readonly ROLE_DEACTIVATE = 'role_deactivate';
    //#endregion

    //#region Facility Settings Permissions
    //Code Review: COMPLETED
    static readonly FACILITY_SETTINGS_EDIT = 'facility_settings_edit';
    //#endregion

    //#region Facility Unavailability Permissions
    //Code Review: COMPLETED
    static readonly FACILITY_HOLIDAY_VIEW = 'facility_holiday_view';
    static readonly FACILITY_HOLIDAY_CREATE = 'facility_holiday_create';
    static readonly FACILITY_HOLIDAY_EDIT = 'facility_holiday_edit';
    static readonly FACILITY_HOLIDAY_DELETE = 'facility_holiday_delete';
    //#endregion

    //#region Branch Permissions
    //Code Review: COMPLETED
    static readonly BRANCH_VIEW = 'branch_view';
    static readonly BRANCH_CREATE = 'branch_create';
    static readonly BRANCH_EDIT = 'branch_edit';
    static readonly BRANCH_DEACTIVATE = 'branch_deactivate';
    //#endregion

    //#region Master Data - Medical History Permissions
    //Code Review: COMPLETED
    static readonly MASTER_DATA_MEDICAL_HISTORY_VIEW = 'master_data_medical_history_view';
    static readonly MASTER_DATA_MEDICAL_HISTORY_CREATE = 'master_data_medical_history_create';
    static readonly MASTER_DATA_MEDICAL_HISTORY_EDIT = 'master_data_medical_history_edit';
    static readonly MASTER_DATA_MEDICAL_HISTORY_DELETE = 'master_data_medical_history_delete';
    //#endregion


}
