import { Permissions } from "@/domain/auth/models/permissions";
import { useSessionStore } from "@/features/session/context";
import {
    adminAppConfigRoute,
    adminAppointmentscalendarRoute,
    adminAppointmentsListRoute,
    adminDoctorListRoute,
    adminHomeRoute,
    adminInventoryListRoute,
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
    adminStaffsListRoute
} from "@/features/shared/routes/admin-routes";
import type { TFunction } from "i18next";
import {
    Bell,
    Calendar,
    CalendarOff,
    CalendarPlus,
    FileText,
    Home,
    Mail,
    MessageCircle,
    Settings,
    Shield,
    Smartphone,
    Stethoscope,
    UserPlus,
    Users
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    MenuContainer,
    NavLinkItem,
    NavSection,
    NavSeparator,
    NavSubMenu
} from "./menu-components";


export function AdminMenuList() {
    const store = useSessionStore();
    const user = store.adminUser;
    const sessionRole = user.sessionRole;
    const { t } = useTranslation("admin");
    return <PermissionBasedMenu sessionRole={sessionRole} t={t} />;
}


function NotificationSettingsSubMenu({
    t,
    sessionRole
}: {
    t: TFunction;
    sessionRole: any;
}) {
    const [isExpanded, setIsExpanded] = useState(false);


    const hasNotificationPermissions =
        sessionRole.hasPermission(Permissions.EMAIL_CONFIG_VIEW) ||
        sessionRole.hasPermission(Permissions.SMS_CONFIG_VIEW) ||
        sessionRole.hasPermission(Permissions.WHATSAPP_CONFIG_VIEW);


    if (!hasNotificationPermissions) return null;


    return (
        <NavSubMenu
            label={t("menu_notification_settings")}
            icon={Bell}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            <NavLinkItem
                to={adminInventoryListRoute}
                label={t("menu_use_cases")}
                icon={FileText}
            />
            <SMSSubMenu t={t} sessionRole={sessionRole} />
            <EmailSubMenu t={t} sessionRole={sessionRole} />
            <WhatsAppSubMenu t={t} sessionRole={sessionRole} />
        </NavSubMenu>
    );
}


function SMSSubMenu({ t, sessionRole }: { t: TFunction; sessionRole: any }) {
    const [isExpanded, setIsExpanded] = useState(false);


    const hasSMSPermissions =
        sessionRole.hasPermission(Permissions.SMS_CONFIG_VIEW) ||
        sessionRole.hasPermission(Permissions.SMS_TEMPLATE_VIEW);


    if (!hasSMSPermissions) return null;


    return (
        <NavSubMenu
            label={t("menu_sms")}
            icon={Smartphone}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            {sessionRole.hasPermission(Permissions.SMS_CONFIG_VIEW) && (
                <NavLinkItem
                    to={adminNotificationsmsConfigRoute}
                    label={t("menu_sms_configuration")}
                    icon={Smartphone}
                />
            )}
            {sessionRole.hasPermission(Permissions.SMS_TEMPLATE_VIEW) && (
                <NavLinkItem
                    to={adminNotificationSmsTemplatesRoute}
                    label={t("menu_sms_templates")}
                    icon={FileText}
                />
            )}
        </NavSubMenu>
    );
}


function EmailSubMenu({ t, sessionRole }: { t: TFunction; sessionRole: any }) {
    const [isExpanded, setIsExpanded] = useState(false);


    const hasEmailPermissions =
        sessionRole.hasPermission(Permissions.EMAIL_CONFIG_VIEW) ||
        sessionRole.hasPermission(Permissions.EMAIL_TEMPLATE_VIEW);


    if (!hasEmailPermissions) return null;


    return (
        <NavSubMenu
            label={t("menu_email")}
            icon={Mail}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            {sessionRole.hasPermission(Permissions.EMAIL_CONFIG_VIEW) && (
                <NavLinkItem
                    to={adminNotificationsEmailConfigRoute}
                    label={t("menu_email_configuration")}
                    icon={Mail}
                />
            )}
            {sessionRole.hasPermission(Permissions.EMAIL_TEMPLATE_VIEW) && (
                <NavLinkItem
                    to={adminNotificationsEmailTemplatesRoute}
                    label={t("menu_email_templates")}
                    icon={FileText}
                />
            )}
        </NavSubMenu>
    );
}


function WhatsAppSubMenu({
    t,
    sessionRole
}: {
    t: TFunction;
    sessionRole: any;
}) {
    const [isExpanded, setIsExpanded] = useState(false);


    const hasWhatsAppPermissions =
        sessionRole.hasPermission(Permissions.WHATSAPP_CONFIG_VIEW) ||
        sessionRole.hasPermission(Permissions.WHATSAPP_TEMPLATE_VIEW);


    if (!hasWhatsAppPermissions) return null;


    return (
        <NavSubMenu
            label={t("menu_whatsapp")}
            icon={MessageCircle}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            {sessionRole.hasPermission(Permissions.WHATSAPP_CONFIG_VIEW) && (
                <NavLinkItem
                    to={adminNotificationswhattsappConfigRoute}
                    label={t("menu_whatsapp_configuration")}
                    icon={MessageCircle}
                />
            )}
            {sessionRole.hasPermission(Permissions.WHATSAPP_TEMPLATE_VIEW) && (
                <NavLinkItem
                    to={adminNotificationswhattsappTemplatesRoute}
                    label={t("menu_whatsapp_templates")}
                    icon={FileText}
                />
            )}
        </NavSubMenu>
    );
}


function PermissionBasedMenu({
    sessionRole,
    t
}: {
    sessionRole: any;
    t: TFunction;
}) {
    return (
        <MenuContainer>
            {/* Home */}
            <NavLinkItem to={adminHomeRoute} label={t("menu_home")} icon={Home} />


            {/* Appointments */}
            {sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_VIEW) && (
                <>
                    <NavSeparator />
                    <NavSection label={t("menu_section_appointments")}>
                        {sessionRole.hasPermission(
                            Permissions.ONLINE_APPOINTMENTS_CREATE
                        ) && (
                            <NavLinkItem
                                to={adminNewAppointmentRoute}
                                label={t("menu_new_appointment")}
                                icon={CalendarPlus}
                                end
                            />
                        )}
                        <NavLinkItem
                            to={adminAppointmentsListRoute}
                            label={t("menu_all_appointments")}
                            icon={Calendar}
                        />
                        <NavLinkItem
                            to={adminAppointmentscalendarRoute}
                            label={t("menu_calendar_view")}
                            icon={Calendar}
                        />
                    </NavSection>
                </>
            )}


            {/* Patients */}
            {sessionRole.hasPermission(Permissions.PATIENT_VIEW) && (
                <>
                    <NavSeparator />
                    <NavSection label={t("menu_section_patients")}>
                        {sessionRole.hasPermission(Permissions.PATIENT_CREATE) && (
                            <NavLinkItem
                                to={adminNewPatientRoute}
                                label={t("menu_new_patient")}
                                icon={UserPlus}
                            />
                        )}
                        <NavLinkItem
                            to={adminPatientsListRoute}
                            label={t("menu_all_patients")}
                            icon={Users}
                        />
                    </NavSection>
                </>
            )}


            {/* Staff */}
            {(sessionRole.hasPermission(Permissions.STAFF_VIEW) ||
                sessionRole.hasPermission(Permissions.ROLE_VIEW)) && (
                <>
                    <NavSeparator />
                    <NavSection label={t("menu_section_staff_management")}>
                        {sessionRole.hasPermission(Permissions.STAFF_VIEW) && (
                            <NavLinkItem
                                to={adminStaffsListRoute}
                                label={t("menu_all_staffs")}
                                icon={Users}
                            />
                        )}
                        {sessionRole.hasPermission(Permissions.STAFF_VIEW) && (
                            <NavLinkItem
                                to={adminDoctorListRoute}
                                label={t("menu_doctors")}
                                icon={Stethoscope}
                            />
                        )}
                        {sessionRole.hasPermission(Permissions.ROLE_VIEW) && (
                            <NavLinkItem
                                to={adminRolesListRoute}
                                label={t("menu_roles")}
                                icon={Shield}
                            />
                        )}
                    </NavSection>
                </>
            )}


            {/* Administration */}
            {(sessionRole.hasPermission(Permissions.FACILITY_SETTINGS_VIEW) ||
                sessionRole.hasPermission(Permissions.EMAIL_CONFIG_VIEW) ||
                sessionRole.hasPermission(Permissions.SMS_CONFIG_VIEW) ||
                sessionRole.hasPermission(Permissions.WHATSAPP_CONFIG_VIEW)) && (
                <>
                    <NavSeparator />
                    <NavSection label={t("menu_section_administration")}>
                        {sessionRole.hasPermission(
                            Permissions.FACILITY_SETTINGS_VIEW
                        ) && (
                            <NavLinkItem
                                to="/admin/facility-settings"
                                label={t("menu_facility_settings")}
                                icon={Settings}
                            />
                        )}


                        {sessionRole.hasPermission(
                            Permissions.FACILITY_SETTINGS_VIEW
                        ) && (
                            <NavLinkItem
                                to="/admin/facility-unavailability"
                                label={t("menu_facility_unavailability")}
                                icon={CalendarOff}
                            />
                        )}


                        {/* App Config - NEW */}
                        <NavLinkItem
                            to={adminAppConfigRoute}
                            label={t("menu_app_config")}
                            icon={Settings}
                        />


                        <NotificationSettingsSubMenu
                            t={t}
                            sessionRole={sessionRole}
                        />
                    </NavSection>
                </>
            )}
        </MenuContainer>
    );
}
