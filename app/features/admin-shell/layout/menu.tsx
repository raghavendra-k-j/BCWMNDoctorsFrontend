import type { StaffUser } from "@/domain/common/models/staff-user";
import { canAccessUserManagement, canCreateAppointment, canManageFacilityNotifications, canManageFacilitySettings, canManageFacilityUnavailability } from "@/domain/common/utils/permission-util";
import { useSessionStore } from "@/features/session/context";
import {
    adminAppointmentsListRoute,
    adminDoctorCalenderRoute,
    adminDoctorsListRoute,
    adminHomeRoute,
    adminInventoryListRoute,
    adminMyProfileRoute,
    adminNewAppointmentRoute,
    adminNewPatientRoute,
    adminNotificationsEmailConfigRoute,
    adminNotificationsEmailTemplatesRoute,
    adminNotificationsmsConfigRoute,
    adminNotificationSmsTemplatesRoute,
    adminNotificationswhattsappConfigRoute,
    adminNotificationswhattsappTemplatesRoute,
    adminPatientsListRoute,
    adminRolesListRoute,
    adminUsersListRoute
} from "@/features/shared/routes/admin-routes";
import type { TFunction } from "i18next";
import { Bell, Calendar, CalendarOff, CalendarPlus, FileText, Home, Mail, MessageCircle, Plus, Settings, Shield, Smartphone, Stethoscope, User, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { useTranslation } from 'react-i18next';
import { MenuContainer, NavLinkItem, NavSection, NavSeparator, NavSubMenu } from "./menu-components";

export function AdminMenuList() {
    const store = useSessionStore();
    const user = store.adminUser;
    const roleType = user.role.type;
    const { t } = useTranslation('admin');

    if (roleType.isDoctor) {
        return <DoctorMenu />;
    }

    if (roleType.isFrontDesk) {
        return <FrontDeskMenu />;
    }

    if (roleType.isAdmin) {
        return <AdminMenu />;
    }

    return (
        <MenuContainer>

            {/* Home */}
            <NavLinkItem to={adminHomeRoute} label={t('menu_home')} icon={Home} />

            {/* Appoinments Management */}
            <NavSeparator />
            <AppointmentsMenu user={user} t={t} />

            {/* Patients Management */}
            <NavSeparator />
            <PatientsMenu user={user} t={t} />

            {/* Staff and Role Management */}
            {canAccessUserManagement(user) && (
                <>
                    <NavSeparator />
                    <UserManagementMenu user={user} t={t} />
                </>
            )}

            {/* Administration */}
            <NavSeparator />
            <AdministrationMenu user={user} t={t} />
        </MenuContainer>
    );
}

function AppointmentsMenu({ user, t }: { user: StaffUser; t: TFunction }) {
    const canCreateAppoinment = canCreateAppointment(user);
    return (
        <NavSection label={t('menu_section_appointments')}>
            {canCreateAppoinment && <NavLinkItem to={adminNewAppointmentRoute} label={t('menu_new_appointment')} icon={Plus} end />}
            <NavLinkItem to={adminAppointmentsListRoute} label={user.role.type.isDoctor ? t('menu_my_appointments') : t('menu_all_appointments')} icon={Calendar} />
        </NavSection>
    );
}

function PatientsMenu({ user, t }: { user: StaffUser; t: TFunction }) {
    const canCreatePatient = canCreateAppointment(user);
    return (
        <NavSection label={t('menu_section_patients')}>
            {canCreatePatient && <NavLinkItem to={adminNewPatientRoute} label={t('menu_new_patient')} icon={User} />}
            <NavLinkItem to={adminPatientsListRoute} label={t('menu_all_patients')} icon={Users} />
        </NavSection>
    );
}

function UserManagementMenu({ user, t }: { user: StaffUser; t: TFunction }) {
    return (
        <NavSection label={t('menu_section_staff_management')}>
            <NavLinkItem to={adminUsersListRoute} label={t('menu_all_staff')} icon={Users} />
            <NavLinkItem to={adminDoctorsListRoute} label={t('menu_doctors')} icon={Stethoscope} />
            <NavLinkItem to={adminRolesListRoute} label={t('menu_roles_permissions')} icon={Shield} />
        </NavSection>
    );
}

function AdministrationMenu({ user, t }: { user: StaffUser; t: TFunction }) {
    const canManageFacilitySettingsPerm = canManageFacilitySettings(user);
    const canManageFacilityUnavailabilityPerm = canManageFacilityUnavailability(user);
    const canManageFacilityNotificationsPerm = canManageFacilityNotifications(user);

    // Don't render the section if no permissions
    if (!canManageFacilitySettingsPerm && !canManageFacilityUnavailabilityPerm && !canManageFacilityNotificationsPerm) {
        return null;
    }

    return (
        <NavSection label={t('menu_section_administration')}>
            {canManageFacilitySettingsPerm && <NavLinkItem to="/admin/facility-settings" label={t('menu_facility_settings')} icon={Settings} />}
            {canManageFacilityUnavailabilityPerm && <NavLinkItem to="/admin/facility-unavailability" label={t('menu_facility_unavailability')} icon={CalendarOff} />}
            {canManageFacilityNotificationsPerm && <NotificationSettingsSubMenu t={t} />}
        </NavSection>
    );
}


function NotificationSettingsSubMenu({ t }: { t: TFunction }) {
    const [isExpanded, setIsExpanded] = useState(false);


    return (
        <NavSubMenu
            label={t('menu_notification_settings')}
            icon={Bell}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            <NavLinkItem to={adminInventoryListRoute} label={t('menu_use_cases')} icon={FileText} />
            <SMSSubMenu t={t} />
            <EmailSubMenu t={t} />
            <WhatsAppSubMenu t={t} />
        </NavSubMenu>
    );
}

function SMSSubMenu({ t }: { t: TFunction }) {
    const [isExpanded, setIsExpanded] = useState(false);


    return (
        <NavSubMenu
            label={t('menu_sms')}
            icon={Smartphone}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            <NavLinkItem to={adminNotificationsmsConfigRoute} label={t('menu_sms_configuration')} icon={Smartphone} />
            <NavLinkItem to={adminNotificationSmsTemplatesRoute} label={t('menu_sms_templates')} icon={FileText} />
        </NavSubMenu>
    );
}

function EmailSubMenu({ t }: { t: TFunction }) {
    const [isExpanded, setIsExpanded] = useState(false);


    return (
        <NavSubMenu
            label={t('menu_email')}
            icon={Mail}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            <NavLinkItem to={adminNotificationsEmailConfigRoute} label={t('menu_email_configuration')} icon={Mail} />
            <NavLinkItem to={adminNotificationsEmailTemplatesRoute} label={t('menu_email_templates')} icon={FileText} />
        </NavSubMenu>
    );
}

function WhatsAppSubMenu({ t }: { t: TFunction }) {
    const [isExpanded, setIsExpanded] = useState(false);


    return (
        <NavSubMenu
            label={t('menu_whatsapp')}
            icon={MessageCircle}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            <NavLinkItem to={adminNotificationswhattsappConfigRoute} label={t('menu_whatsapp_configuration')} icon={MessageCircle} />
            <NavLinkItem to={adminNotificationswhattsappTemplatesRoute} label={t('menu_whatsapp_templates')} icon={FileText} />
        </NavSubMenu>
    );
}




function DoctorMenu() {
    const { t } = useTranslation('admin');
    return (
        <MenuContainer>
            <NavLinkItem to={adminHomeRoute} label={t('menu_doctor_home')} icon={Home} />
            <NavLinkItem to={adminAppointmentsListRoute} label={t('menu_doctor_appointments')} icon={Calendar} />
            <NavLinkItem to={adminPatientsListRoute} label={t('menu_doctor_patients')} icon={Users} />
            <NavLinkItem to={adminMyProfileRoute} label={t('menu_my_profile')} icon={User} />
        </MenuContainer>
    );
}

function FrontDeskMenu() {
    const { t } = useTranslation('admin');
    return (
        <MenuContainer>
            <NavLinkItem to={adminHomeRoute} label={t('menu_front_desk_home')} icon={Home} />
            <NavSeparator />
            <NavSection label={t('menu_section_appointments')}>
                <NavLinkItem to={adminNewAppointmentRoute} label={t('menu_new_appointment')} icon={CalendarPlus} end />
                <NavLinkItem to={adminAppointmentsListRoute} label={t('menu_all_appointments')} icon={Calendar} />
            </NavSection>
            <NavSeparator />
            <NavSection label={t('menu_section_patients')}>
                <NavLinkItem to={adminNewPatientRoute} label={t('menu_new_patient')} icon={UserPlus} />
                <NavLinkItem to={adminPatientsListRoute} label={t('menu_all_patients')} icon={Users} />
            </NavSection>
            <NavSeparator />
            <NavSection label={t('menu_section_staff_management')}>
                <NavLinkItem to={adminUsersListRoute} label={t('menu_all_staff')} icon={Users} />
                <NavLinkItem to={adminDoctorsListRoute} label={t('menu_doctors')} icon={Stethoscope} />
            </NavSection>
            <NavSeparator />
            <NavLinkItem to={adminMyProfileRoute} label={t('menu_my_profile')} icon={User} />
        </MenuContainer>
    );
}

function AdminMenu() {
    const { t } = useTranslation('admin');
    return (
        <MenuContainer>
            <NavLinkItem to={adminHomeRoute} label={t('menu_home')} icon={Home} />
            <NavSeparator />
            <NavSection label={t('menu_section_appointments')}>
                <NavLinkItem to={adminNewAppointmentRoute} label={t('menu_new_appointment')} icon={CalendarPlus} end />
                <NavLinkItem to={adminAppointmentsListRoute} label={t('menu_all_appointments')} icon={Calendar} />
            </NavSection>
            <NavSeparator />
            <NavSection label={t('menu_section_patients')}>
                <NavLinkItem to={adminNewPatientRoute} label={t('menu_new_patient')} icon={UserPlus} />
                <NavLinkItem to={adminPatientsListRoute} label={t('menu_all_patients')} icon={Users} />
            </NavSection>
            <NavSeparator />
            <NavSection label={t('menu_section_staff_management')}>
                <NavLinkItem to={adminUsersListRoute} label={t('menu_all_staff')} icon={Users} />
                <NavLinkItem to={adminDoctorsListRoute} label={t('menu_doctors')} icon={Stethoscope} />
            </NavSection>
            <NavSeparator />
            <NavSection label={t('menu_section_administration')}>
                <NavLinkItem to="/admin/facility-settings" label={t('menu_facility_settings')} icon={Settings} />
                <NavLinkItem to={adminRolesListRoute} label={t('menu_roles_permissions')} icon={Shield} />
                <NavLinkItem to="/admin/facility-unavailability" label={t('menu_facility_unavailability')} icon={CalendarOff} />
                <NotificationSettingsSubMenu t={t} />
            </NavSection>
            <NavSeparator />
            <NavLinkItem to={adminMyProfileRoute} label={t('menu_my_profile')} icon={User} />
        </MenuContainer>
    );
}


