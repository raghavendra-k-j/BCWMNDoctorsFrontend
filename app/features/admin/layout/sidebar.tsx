/**
 * Admin Sidebar
 * Collapsible navigation sidebar with menu items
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
    adminNewAppointmentRoute,
    adminNewPatientRoute,
    adminPatientsListRoute,
    adminRolesListRoute,
    adminStaffsListRoute
} from "@/features/shared/routes/admin-routes";
import { adminNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import {
    Briefcase,
    CalendarCheck,
    CalendarDays,
    CalendarPlus,
    CalendarX,
    Home,
    PanelLeft,
    PanelLeftClose,
    Settings,
    ShieldCheck,
    Sliders,
    Stethoscope,
    UserPlus,
    UsersRound
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { NavLink, useMatch, useResolvedPath } from "react-router";
import { useAdminLayoutStore } from "./context";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import "./styles.css";


// Icon color keys
type IconColorKey = 
    | "home" | "newAppointment" | "allAppointments" | "calendar" 
    | "newPatient" | "allPatients" | "staff" | "doctor" 
    | "role" | "settings" | "facilityUnavailability" | "config" | "default";

const ICON_COLORS: Record<IconColorKey, string> = {
    home: "text-(--sidebar-icon-home)",
    newAppointment: "text-(--sidebar-icon-new-appointment)",
    allAppointments: "text-(--sidebar-icon-all-appointments)",
    calendar: "text-(--sidebar-icon-calendar)",
    newPatient: "text-(--sidebar-icon-new-patient)",
    allPatients: "text-(--sidebar-icon-all-patients)",
    staff: "text-(--sidebar-icon-staff)",
    doctor: "text-(--sidebar-icon-doctor)",
    role: "text-(--sidebar-icon-role)",
    settings: "text-(--sidebar-icon-settings)",
    facilityUnavailability: "text-(--sidebar-icon-facility-unavailability)",
    config: "text-(--sidebar-icon-config)",
    default: "text-(--sidebar-icon-default)",
};


// Single menu item
type MenuItemProps = {
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor?: IconColorKey;
    end?: boolean;
    isCollapsed: boolean;
};

function MenuItem({ to, label, icon: Icon, iconColor = "default", end = false, isCollapsed }: MenuItemProps) {
    const resolved = useResolvedPath(to);
    const match = useMatch({ path: resolved.pathname, end });
    const isActive = !!match;

    const className = cn(
        "sidebar-item",
        isActive && "sidebar-item--active",
        isCollapsed && "sidebar-item--collapsed"
    );

    const link = (
        <NavLink
            to={to}
            end={end}
            className={className}
        >
            <Icon className={cn("sidebar-item__icon", ICON_COLORS[iconColor])} />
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


// Section label or divider
function SectionLabel({ label, isCollapsed }: { label: string; isCollapsed: boolean }) {
    if (isCollapsed) {
        return <div className="sidebar-section-divider" />;
    }
    return <div className="sidebar-section">{label}</div>;
}


// Main sidebar component
function useSidebarPermissions(sessionRole: { hasPermission: (p: string) => boolean }) {
    const hasPermission = (permission: string) => sessionRole.hasPermission(permission);
    
    const canViewAppointments = hasPermission(Permissions.ONLINE_APPOINTMENTS_VIEW);
    const canCreateAppointments = hasPermission(Permissions.ONLINE_APPOINTMENTS_CREATE);
    const canViewPatients = hasPermission(Permissions.PATIENT_VIEW);
    const canCreatePatients = hasPermission(Permissions.PATIENT_CREATE);
    const canViewStaff = hasPermission(Permissions.STAFF_VIEW);
    const canViewRoles = hasPermission(Permissions.ROLE_VIEW);
    const canViewFacilitySettings = hasPermission(Permissions.FACILITY_SETTINGS_VIEW);

    return {
        canViewAppointments,
        canCreateAppointments,
        canViewPatients,
        canCreatePatients,
        canViewStaff,
        canViewRoles,
        canViewFacilitySettings,
        showAppointmentsSection: canCreateAppointments || canViewAppointments,
        showPatientsSection: canCreatePatients || canViewPatients,
        showStaffSection: canViewStaff || canViewRoles,
        showAdministrationSection: canViewFacilitySettings || true,
    };
}

export function AdminSidebar() {
    const layoutStore = useAdminLayoutStore();
    const sessionStore = useSessionStore();
    const sessionRole = sessionStore.adminUser.sessionRole;
    const { t } = useTranslation(adminNamespace);

    // Permission checks and section visibility
    const {
        canViewAppointments,
        canCreateAppointments,
        canViewPatients,
        canCreatePatients,
        canViewStaff,
        canViewRoles,
        canViewFacilitySettings,
        showAppointmentsSection,
        showPatientsSection,
        showStaffSection,
        showAdministrationSection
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
                        {/* Collapse Toggle */}
                        <div className={cn(
                            "flex items-center border-b border-[var(--sidebar-border)]",
                            // Use same margin as sidebar items for vertical rhythm, and padding to match
                            "m-[var(--sidebar-item-margin)] p-[var(--sidebar-item-margin)]",
                            isCollapsed ? "justify-center" : "justify-start"
                        )}>
                            {(() => {
                                const toggleButton = (
                                    <button
                                        onClick={() => layoutStore.toggleSidebar()}
                                        className={cn(
                                            "flex items-center rounded-[var(--sidebar-item-radius)] transition-colors",
                                            "h-[var(--sidebar-item-height)]", // Match item height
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

                            {/* Settings */}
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
                        </nav>
                    </aside>
                );
            }}
        </Observer>
    );
}
