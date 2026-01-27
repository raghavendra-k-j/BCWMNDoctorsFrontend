/**
 * Admin Sidebar - Collapsible navigation with permission-based menu items
 */

import { Permissions } from "@/domain/auth/models/permissions";
import { useSessionStore } from "@/features/session/context";
import {
    adminAppointmentsCalendarRoute,
    adminAppointmentsListRoute,
    adminConfigurations,
    adminDoctorListRoute,
    adminFacilitySettings,
    adminFacilityUnavailability,
    adminHomeRoute,
    adminInventoryListRoute,
    adminMasterMedicalHistoryRoute,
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
    allFacilities,
    branchList,
    createBranch,
    facilitySettings
} from "@/features/shared/routes/admin-routes";
import { adminNamespace } from "@/i18n/namespaces";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { cn } from "@/ui/utils/cn";
import {
    Bell,
    Briefcase,
    Building,
    Building2,
    CalendarCheck,
    CalendarDays,
    CalendarPlus,
    CalendarX,
    History,
    Home,
    Mail,
    MessageCircle,
    MessageSquare,
    PanelLeft,
    PanelLeftClose,
    Settings,
    Settings2,
    ShieldCheck,
    Sliders,
    Stethoscope,
    UserPlus,
    UsersRound,
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { NavLink, useMatch, useResolvedPath } from "react-router";
import { useAdminLayoutStore } from "./context";
import "./styles.css";


type IconColorKey = 
    | "home" | "newAppointment" | "allAppointments" | "calendar" 
    | "newPatient" | "allPatients" | "staff" | "doctor" 
    | "role" | "settings" | "facilityUnavailability" | "config" 
    | "medicalHistory" | "notifications" | "email" | "whatsapp" | "sms" 
    | "default";

const ICON_CSS_KEYS: Record<IconColorKey, string> = {
    home: "home",
    newAppointment: "new-appointment",
    allAppointments: "all-appointments",
    calendar: "calendar",
    newPatient: "new-patient",
    allPatients: "all-patients",
    staff: "staff",
    doctor: "doctor",
    role: "role",
    settings: "settings",
    facilityUnavailability: "facility-unavailability",
    config: "config",
    medicalHistory: "medical-history",
    notifications: "notifications",
    email: "email",
    whatsapp: "whatsapp",
    sms: "sms",
    default: "default",
};


type MenuItemProps = {
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor?: IconColorKey;
    end?: boolean;
    isCollapsed: boolean;
};

/** Single navigation item with icon and optional tooltip */
function MenuItem({ to, label, icon: Icon, iconColor = "default", end = false, isCollapsed }: MenuItemProps) {
    const resolved = useResolvedPath(to);
    const match = useMatch({ path: resolved.pathname, end });
    const isActive = !!match;

    const className = cn(
        "sidebar-item",
        isActive && "sidebar-item--active",
        isCollapsed && "sidebar-item--collapsed"
    );

    const cssKey = ICON_CSS_KEYS[iconColor] || "default";
    
    const iconStyle = {
        color: `var(--sidebar-icon-${cssKey}-fg)`,
        backgroundColor: `var(--sidebar-icon-${cssKey}-bg)`
    };

    const itemStyle = isActive ? {
        backgroundColor: `var(--sidebar-icon-${cssKey}-bg)`,
        borderLeftColor: `var(--sidebar-icon-${cssKey}-fg)`,
        color: "#fff" 
    } : undefined;

    const link = (
        <NavLink to={to} end={end} className={className} style={itemStyle}>
            <div className="sidebar-item__icon-wrapper" style={iconStyle}>
                <Icon className="sidebar-item__icon" />
            </div>
            {!isCollapsed && <span className="sidebar-item__label">{label}</span>}
        </NavLink>
    );

    if (isCollapsed) {
        return (
            <TooltipView 
                trigger={link}
                content={label} 
                contentProps={{ side: "right", sideOffset: 5 }}
            />
        );
    }

    return link;
}


/** Section header or divider when collapsed */
function SectionLabel({ label, isCollapsed }: { label: string; isCollapsed: boolean }) {
    if (isCollapsed) {
        return <div className="sidebar-section-divider" />;
    }
    return <div className="sidebar-section">{label}</div>;
}


/** Permission checks for sidebar visibility */
function useSidebarPermissions(sessionRole: { hasPermission: (p: string) => boolean }) {
    const hasPermission = (permission: string) => sessionRole.hasPermission(permission);
    
    const canViewAppointments = hasPermission(Permissions.ONLINE_APPOINTMENTS_VIEW);
    const canCreateAppointments = hasPermission(Permissions.ONLINE_APPOINTMENTS_CREATE);
    const canViewPatients = hasPermission(Permissions.PATIENT_VIEW);
    const canCreatePatients = hasPermission(Permissions.PATIENT_CREATE);
    const canViewStaff = hasPermission(Permissions.STAFF_VIEW);
    const canViewRoles = hasPermission(Permissions.ROLE_VIEW);
    const canViewMasterData = true; // TODO: Add proper permission check
    const canViewFacilitySettings = hasPermission(Permissions.FACILITY_SETTINGS_VIEW);
    const canCreateBranch = hasPermission(Permissions.PATIENT_CREATE);
    const canViewBranch = hasPermission(Permissions.PATIENT_CREATE);
    return {
        canViewAppointments,
        canCreateAppointments,
        canViewPatients,
        canCreatePatients,
        canViewStaff,
        canViewRoles,
        canViewMasterData,
        canCreateBranch,
        canViewBranch,
        canViewFacilitySettings,
        showAppointmentsSection: canCreateAppointments || canViewAppointments,
        showPatientsSection: canCreatePatients || canViewPatients,
        showStaffSection: canViewStaff || canViewRoles,
        showAdministrationSection: canViewFacilitySettings || true,
        showNotificationsSection: true, // TODO: Add proper permission check
    };
}


/** Collapsible sidebar with navigation menu */
export function AdminSidebar() {
    const layoutStore = useAdminLayoutStore();
    const sessionStore = useSessionStore();
    const sessionRole = sessionStore.adminUser.sessionRole;
    const { t } = useTranslation(adminNamespace);

    const {
        canViewAppointments,
        canCreateAppointments,
        canViewPatients,
        canCreatePatients,
        canViewStaff,
        canViewRoles,
        canViewMasterData,
        canViewFacilitySettings,
        showAppointmentsSection,
        showPatientsSection,
        showStaffSection,
        showAdministrationSection,
        showNotificationsSection,
        canViewBranch,
        canCreateBranch
    } = useSidebarPermissions(sessionRole);

    return (
        <Observer>
            {() => {
                const isCollapsed = layoutStore.isSidebarCollapsed;

                return (
                    <aside className={cn(
                        "admin-sidebar",
                        isCollapsed ? "admin-sidebar--collapsed" : "admin-sidebar--expanded"
                    )}>
                        {/* Toggle Button */}
                        <div className={cn(
                            "flex items-center border-b border-[var(--sidebar-border)]",
                            "m-[var(--sidebar-item-margin)] p-[var(--sidebar-item-margin)]",
                            isCollapsed ? "justify-center" : "justify-start"
                        )}>
                            {(() => {
                                const toggleButton = (
                                    <button
                                        onClick={() => layoutStore.toggleSidebar()}
                                        className={cn(
                                            "flex items-center rounded-[var(--sidebar-item-radius)] transition-colors",
                                            "h-[var(--sidebar-item-height)]",
                                            isCollapsed 
                                                ? "justify-center w-full p-0" 
                                                : "justify-start w-full gap-[var(--sidebar-item-gap)] px-[var(--sidebar-item-padding-x)]",
                                            "text-[var(--sidebar-text-secondary)] hover:text-[var(--sidebar-text)] hover:bg-[var(--sidebar-bg-hover)]"
                                        )}
                                    >
                                        {isCollapsed ? (
                                            <PanelLeft size={18} />
                                        ) : (
                                            <>
                                                <PanelLeftClose size={18} className="shrink-0" />
                                                <span className="text-[length:var(--sidebar-font-size)] font-medium whitespace-nowrap overflow-hidden text-ellipsis">
                                                    {t("navmenu.collapse", { defaultValue: "Collapse Sidebar" })}
                                                </span>
                                            </>
                                        )}
                                    </button>
                                );

                                if (isCollapsed) {
                                    return (
                                        <TooltipView
                                            trigger={toggleButton}
                                            content={t("navmenu.expand", { defaultValue: "Expand Sidebar" })}
                                            contentProps={{ side: "right" }}
                                        />
                                    );
                                }

                                return toggleButton;
                            })()}
                        </div>

                        <nav className="sidebar-nav">
                            {/* Home */}
                            <MenuItem
                                to={adminHomeRoute}
                                label={t("navmenu.home")}
                                icon={Home}
                                iconColor="home"
                                isCollapsed={isCollapsed}
                                end
                            />

                            {/* Appointments */}
                            {showAppointmentsSection && (
                                <SectionLabel label={t("navmenu.appointments-section-title")} isCollapsed={isCollapsed} />
                            )}
                            
                            {canCreateAppointments && (
                                <MenuItem
                                    to={adminNewAppointmentRoute}
                                    label={t("navmenu.new-appointment")}
                                    icon={CalendarPlus}
                                    iconColor="newAppointment"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewAppointments && (
                                <MenuItem
                                    to={adminAppointmentsListRoute}
                                    label={t("navmenu.all-appointments")}
                                    icon={CalendarCheck}
                                    iconColor="allAppointments"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewAppointments && (
                                <MenuItem
                                    to={adminAppointmentsCalendarRoute}
                                    label={t("navmenu.calendar-view")}
                                    icon={CalendarDays}
                                    iconColor="calendar"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {/* Patients */}
                            {showPatientsSection && (
                                <SectionLabel label={t("navmenu.patients-section-title")} isCollapsed={isCollapsed} />
                            )}
                            
                            {canCreatePatients && (
                                <MenuItem
                                    to={adminNewPatientRoute}
                                    label={t("navmenu.new-patient")}
                                    icon={UserPlus}
                                    iconColor="newPatient"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewPatients && (
                                <MenuItem
                                    to={adminPatientsListRoute}
                                    label={t("navmenu.all-patients")}
                                    icon={UsersRound}
                                    iconColor="allPatients"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {/* Staff */}
                            {showStaffSection && (
                                <SectionLabel label={t("navmenu.staff-section-title")} isCollapsed={isCollapsed} />
                            )}
                            
                            {canViewStaff && (
                                <MenuItem
                                    to={adminStaffsListRoute}
                                    label={t("navmenu.all-staffs")}
                                    icon={Briefcase}
                                    iconColor="staff"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewStaff && (
                                <MenuItem
                                    to={adminDoctorListRoute}
                                    label={t("navmenu.doctors")}
                                    icon={Stethoscope}
                                    iconColor="doctor"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewRoles && (
                                <MenuItem
                                    to={adminRolesListRoute}
                                    label={t("navmenu.roles")}
                                    icon={ShieldCheck}
                                    iconColor="role"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {/* Facility Management */}
                            <SectionLabel label={t("navmenu.facility-management-section-title")} isCollapsed={isCollapsed} />
                            
                            {canViewFacilitySettings && (
                                <MenuItem
                                    to={facilitySettings}
                                    label={t("navmenu.new-facility")}
                                    icon={Building}
                                    iconColor="settings"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewFacilitySettings && (
                                <MenuItem
                                    to={allFacilities}
                                    label={t("navmenu.all-facilities")}
                                    icon={Building2}
                                    iconColor="settings"
                                    isCollapsed={isCollapsed}
                                />
                            )}
{/*                             
                            
                            {canCreateBranch && (
                                <MenuItem
                                    to={createBranch}
                                    label={t("navmenu.new-branch")}
                                    icon={Building}
                                    iconColor="settings"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewBranch && (
                                <MenuItem
                                    to={branchList}
                                    label={t("navmenu.all-branches")}
                                    icon={Building2}
                                    iconColor="settings"
                                    isCollapsed={isCollapsed}
                                />
                            )} */}
                            {/* Master Data */}
                            {canViewMasterData && (
                                <>
                                    <SectionLabel label={t("navmenu.master-data-section-title")} isCollapsed={isCollapsed} />

                                    <MenuItem
                                        to={adminMasterMedicalHistoryRoute}
                                        label={t("navmenu.medical-history")}
                                        icon={History}
                                        iconColor="medicalHistory"
                                        isCollapsed={isCollapsed}
                                    />
                                </>
                            )}

                            {/* Administration */}
                            {showAdministrationSection && (
                                <SectionLabel label={t("navmenu.administration-section-title")} isCollapsed={isCollapsed} />
                            )}
                            {canViewFacilitySettings && (
                                <MenuItem
                                    to={adminFacilitySettings}
                                    label={t("navmenu.facility-settings")}
                                    icon={Settings}
                                    iconColor="settings"
                                    isCollapsed={isCollapsed}   
                                />
                            )}
                            {canViewFacilitySettings && (
                                <MenuItem
                                    to={branchList}
                                    label= {t("navmenu.all-branches")}
                                    icon={Settings}
                                    iconColor="settings"
                                    isCollapsed={isCollapsed}   
                                />
                            )}
                            
                            {canViewFacilitySettings && (
                                <MenuItem
                                    to={adminFacilityUnavailability}
                                    label={t("navmenu.facility-unavailability")}
                                    icon={CalendarX}
                                    iconColor="facilityUnavailability"
                                    isCollapsed={isCollapsed}
                                />
                            )}
                            
                            <MenuItem
                                to={adminConfigurations}
                                label={t("navmenu.app-config")}
                                icon={Sliders}
                                iconColor="config"
                                isCollapsed={isCollapsed}
                            />

                            {/* Notifications */}
                            {showNotificationsSection && (
                                <SectionLabel label={t("navmenu.notifications-section-title")} isCollapsed={isCollapsed} />
                            )}

                            <MenuItem
                                to={adminInventoryListRoute}
                                label={t("navmenu.use-cases")}
                                icon={Bell}
                                iconColor="notifications"
                                isCollapsed={isCollapsed}
                            />

                            <MenuItem
                                to={adminNotificationsEmailTemplatesRoute}
                                label={t("navmenu.email-templates")}
                                icon={Mail}
                                iconColor="email"
                                isCollapsed={isCollapsed}
                            />

                            <MenuItem
                                to={adminNotificationsEmailConfigRoute}
                                label={t("navmenu.email-configuration")}
                                icon={Settings2}
                                iconColor="email"
                                isCollapsed={isCollapsed}
                            />

                            <MenuItem
                                to={adminNotificationswhattsappTemplatesRoute}
                                label={t("navmenu.whatsapp-templates")}
                                icon={MessageSquare}
                                iconColor="whatsapp"
                                isCollapsed={isCollapsed}
                            />

                            <MenuItem
                                to={adminNotificationswhattsappConfigRoute}
                                label={t("navmenu.whatsapp-configuration")}
                                icon={Settings2}
                                iconColor="whatsapp"
                                isCollapsed={isCollapsed}
                            />

                            <MenuItem
                                to={adminNotificationSmsTemplatesRoute}
                                label={t("navmenu.sms-templates")}
                                icon={MessageCircle}
                                iconColor="sms"
                                isCollapsed={isCollapsed}
                            />

                            <MenuItem
                                to={adminNotificationsmsConfigRoute}
                                label={t("navmenu.sms-configuration")}
                                icon={Settings2}
                                iconColor="sms"
                                isCollapsed={isCollapsed}
                            />
                        </nav>
                    </aside>
                );
            }}
        </Observer>
    );
}
