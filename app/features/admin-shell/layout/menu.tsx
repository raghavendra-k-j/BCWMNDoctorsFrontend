import { useSessionStore } from "@/features/session/context";
import {
    adminAppointmentsListRoute,
    adminDoctorListRoute,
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
    adminStaffsListRoute,
} from "@/features/shared/routes/admin-routes";
import type { TFunction } from "i18next";
import { Bell, Calendar, CalendarOff, CalendarPlus, FileText, Home, Mail, MessageCircle, Settings, Shield, Smartphone, Stethoscope, User, UserPlus, Users } from "lucide-react";
import { useState } from "react";
import { useTranslation } from 'react-i18next';
import { MenuContainer, NavLinkItem, NavSection, NavSeparator, NavSubMenu } from "./menu-components";

export function AdminMenuList() {
    const store = useSessionStore();
    const user = store.adminUser;
    const roleType = user.sessionRole.role.type;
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

    return null;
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
            {/* Home Page */}
            <NavLinkItem to={adminHomeRoute} label={t('menu_doctor_home')} icon={Home} />
            {/* Appointments */}
            <NavLinkItem to={adminAppointmentsListRoute} label={t('menu_doctor_appointments')} icon={Calendar} />
            {/* Patients */}
            <NavLinkItem to={adminPatientsListRoute} label={t('menu_doctor_patients')} icon={Users} />
            {/* My Profile */}
            <NavLinkItem to={adminMyProfileRoute} label={t('menu_my_profile')} icon={User} />
        </MenuContainer>
    );
}

function FrontDeskMenu() {
    const { t } = useTranslation('admin');
    return (
        <MenuContainer>
            {/* Home Page */}
            <NavLinkItem to={adminHomeRoute} label={t('menu_front_desk_home')} icon={Home} />
            <NavSeparator />
            {/* Appointment Section */}
            <NavSection label={t('menu_section_appointments')}>
                <NavLinkItem to={adminNewAppointmentRoute} label={t('menu_new_appointment')} icon={CalendarPlus} end />
                <NavLinkItem to={adminAppointmentsListRoute} label={t('menu_all_appointments')} icon={Calendar} />
            </NavSection>
            <NavSeparator />
            {/* Patients Section */}
            <NavSection label={t('menu_section_patients')}>
                <NavLinkItem to={adminNewPatientRoute} label={t('menu_new_patient')} icon={UserPlus} />
                <NavLinkItem to={adminPatientsListRoute} label={t('menu_all_patients')} icon={Users} />
            </NavSection>
            <NavSeparator />
            {/* Staff Management Section */}
            <NavSection label={t('menu_section_staff_management')}>
                <NavLinkItem to={adminStaffsListRoute} label={t('menu_all_staffs')} icon={Users} />
                <NavLinkItem to={adminDoctorListRoute} label={t('menu_doctors')} icon={Stethoscope} />
            </NavSection>
            <NavSeparator />
            {/* My Profile */}
            <NavLinkItem to={adminMyProfileRoute} label={t('menu_my_profile')} icon={User} />
        </MenuContainer>
    );
}

function AdminMenu() {
    const { t } = useTranslation('admin');
    return (
        <MenuContainer>

            {/* Home Page */}
            <NavLinkItem to={adminHomeRoute} label={t('menu_home')} icon={Home} />

            {/* Appointment Section */}
            <NavSeparator />
            <NavSection label={t('menu_section_appointments')}>
                <NavLinkItem to={adminNewAppointmentRoute} label={t('menu_new_appointment')} icon={CalendarPlus} end />
                <NavLinkItem to={adminAppointmentsListRoute} label={t('menu_all_appointments')} icon={Calendar} />
            </NavSection>

            {/* Patients Section */}
            <NavSeparator />
            <NavSection label={t('menu_section_patients')}>
                <NavLinkItem to={adminNewPatientRoute} label={t('menu_new_patient')} icon={UserPlus} />
                <NavLinkItem to={adminPatientsListRoute} label={t('menu_all_patients')} icon={Users} />
            </NavSection>

            {/* Staff Management Section */}
            <NavSeparator />
            <NavSection label={t('menu_section_staff_management')}>
                <NavLinkItem to={adminStaffsListRoute} label={t('menu_all_staffs')} icon={Users} />
                <NavLinkItem to={adminDoctorListRoute} label={t('menu_doctors')} icon={Stethoscope} />
                <NavLinkItem to={adminRolesListRoute} label={t('menu_roles')} icon={Shield} />
            </NavSection>

            {/* Administration Section */}
            <NavSeparator />
            <NavSection label={t('menu_section_administration')}>
                <NavLinkItem to="/admin/facility-settings" label={t('menu_facility_settings')} icon={Settings} />
                <NavLinkItem to="/admin/facility-unavailability" label={t('menu_facility_unavailability')} icon={CalendarOff} />
                <NotificationSettingsSubMenu t={t} />
            </NavSection>

            {/* My Profile Section */}
            {/* TODO: Remove it When Development Completes */}
            <NavSeparator />
            <NavLinkItem to={adminMyProfileRoute} label={t('menu_my_profile')} icon={User} />
        </MenuContainer>
    );
}


