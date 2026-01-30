export class Permissions {

    //#region Patient Management Permissions
    static readonly PATIENT_VIEW = 'patient_view';
    static readonly PATIENT_CREATE = 'patient_create';
    static readonly PATIENT_EDIT = 'patient_edit';
    static readonly PATIENT_DEACTIVATE = 'patient_deactivate';
    static readonly PATIENT_RECORD_MANAGE = 'patient_record_manage';
    //#endregion

    //#region Online Appointments Permissions
    static readonly ONLINE_APPOINTMENTS_VIEW = 'online_appointments_view';
    static readonly ONLINE_APPOINTMENTS_CREATE = 'online_appointments_create';
    static readonly ONLINE_APPOINTMENTS_EDIT = 'online_appointments_edit';
    static readonly ONLINE_APPOINTMENTS_RESCHEDULE = 'online_appointments_reschedule';
    static readonly ONLINE_APPOINTMENTS_CANCEL = 'online_appointments_cancel';
    //#endregion

    //#region Staff Management Permissions
    static readonly STAFF_VIEW = 'staff_view';
    static readonly STAFF_CREATE = 'staff_create';
    static readonly STAFF_EDIT = 'staff_edit';
    static readonly STAFF_DEACTIVATE = 'staff_deactivate';
    //#endregion

    //#region Role Management Permissions
    static readonly ROLE_VIEW = 'role_view';
    static readonly ROLE_CREATE = 'role_create';
    static readonly ROLE_EDIT = 'role_edit';
    static readonly ROLE_DEACTIVATE = 'role_deactivate';
    //#endregion

    //#region Facility Settings Permissions
    static readonly FACILITY_SETTINGS_VIEW = 'facility_settings_view';
    static readonly FACILITY_SETTINGS_EDIT = 'facility_settings_edit';
    //#endregion

    //#region Facility Unavailability Permissions
    static readonly FACILITY_UNAVAILABILITY_VIEW = 'facility_unavailability_view';
    static readonly FACILITY_UNAVAILABILITY_CREATE = 'facility_unavailability_create';
    static readonly FACILITY_UNAVAILABILITY_EDIT = 'facility_unavailability_edit';
    static readonly FACILITY_UNAVAILABILITY_DELETE = 'facility_unavailability_delete';
    //#endregion

    //#region Branch Permissions
    static readonly BRANCH_VIEW = 'branch_view';
    static readonly BRANCH_CREATE = 'branch_create';
    static readonly BRANCH_EDIT = 'branch_edit';
    static readonly BRANCH_DEACTIVATE = 'branch_deactivate';
    //#endregion

    //#region Master Data - Medical History Permissions
    static readonly MASTER_DATA_MEDICAL_HISTORY_VIEW = 'master_data_medical_history_view';
    static readonly MASTER_DATA_MEDICAL_HISTORY_CREATE = 'master_data_medical_history_create';
    static readonly MASTER_DATA_MEDICAL_HISTORY_EDIT = 'master_data_medical_history_edit';
    static readonly MASTER_DATA_MEDICAL_HISTORY_DELETE = 'master_data_medical_history_delete';
    //#endregion
}
