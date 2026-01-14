export class PermissionGroups {
    static readonly PATIENT_MANAGEMENT = 'patient_management';
    static readonly ONLINE_APPOINTMENTS = 'online_appointments';
    static readonly STAFF_MANAGEMENT = 'staff_management';
    static readonly ROLE_MANAGEMENT = 'role_management';
    static readonly FACILITY_SETTINGS = 'facility_settings';
    static readonly EMAIL_SETTINGS = 'email_settings';
    static readonly SMS_SETTINGS = 'sms_settings';
    static readonly WHATSAPP_SETTINGS = 'whatsapp_settings';
}

export class Permissions {
    static FACILITY_VIEW='facility_view';
    static BRANCH_CREATE='branch_create';
    // Patient Management Permissions
    static readonly PATIENT_VIEW = 'patient_view';
    static readonly PATIENT_CREATE = 'patient_create';
    static readonly PATIENT_EDIT = 'patient_edit';
    static readonly PATIENT_DEACTIVATE = 'patient_deactivate';
    static readonly PATIENT_RECORD_MANAGE = 'patient_record_manage';

    // Online Appointments Permissions
    static readonly ONLINE_APPOINTMENTS_VIEW = 'online_appointments_view';
    static readonly ONLINE_APPOINTMENTS_CREATE = 'online_appointments_create';
    static readonly ONLINE_APPOINTMENTS_EDIT = 'online_appointments_edit';
    static readonly ONLINE_APPOINTMENTS_RESCHEDULE = 'online_appointments_reschedule';
    static readonly ONLINE_APPOINTMENTS_CANCEL = 'online_appointments_cancel';

    // Staff Management Permissions
    static readonly STAFF_VIEW = 'staff_view';
    static readonly STAFF_CREATE = 'staff_create';
    static readonly STAFF_EDIT = 'staff_edit';
    static readonly STAFF_DEACTIVATE = 'staff_deactivate';

    // Role Management Permissions
    static readonly ROLE_VIEW = 'role_view';
    static readonly ROLE_CREATE = 'role_create';
    static readonly ROLE_EDIT = 'role_edit';
    static readonly ROLE_DEACTIVATE = 'role_deactivate';

    // Facility Settings Permissions
    static readonly FACILITY_SETTINGS_VIEW = 'facility_settings_view';
    static readonly FACILITY_SETTINGS_EDIT = 'facility_settings_edit';

    // Email Settings & Templates Permissions
    static readonly EMAIL_CONFIG_VIEW = 'email_config_view';
    static readonly EMAIL_CONFIG_EDIT = 'email_config_edit';
    static readonly EMAIL_TEMPLATE_VIEW = 'email_template_view';
    static readonly EMAIL_TEMPLATE_CREATE = 'email_template_create';
    static readonly EMAIL_TEMPLATE_EDIT = 'email_template_edit';

    // SMS Settings & Templates Permissions
    static readonly SMS_CONFIG_VIEW = 'sms_config_view';
    static readonly SMS_CONFIG_EDIT = 'sms_config_edit';
    static readonly SMS_TEMPLATE_VIEW = 'sms_template_view';
    static readonly SMS_TEMPLATE_CREATE = 'sms_template_create';
    static readonly SMS_TEMPLATE_EDIT = 'sms_template_edit';

    // WhatsApp Settings & Templates Permissions
    static readonly WHATSAPP_CONFIG_VIEW = 'whatsapp_config_view';
    static readonly WHATSAPP_CONFIG_EDIT = 'whatsapp_config_edit';
    static readonly WHATSAPP_TEMPLATE_VIEW = 'whatsapp_template_view';
    static readonly WHATSAPP_TEMPLATE_CREATE = 'whatsapp_template_create';
    static readonly WHATSAPP_TEMPLATE_EDIT = 'whatsapp_template_edit';
}
