/**
 * Admin Sidebar - Collapsible navigation with permission-based menu items
 */

import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";
import { useSessionStore } from "@/features/session/context";
import {
    canCreatePatient,
    canCreateStaff,
    canManageAllFacilities,
    canViewAppConfiguration,
    canViewBranch,
    canViewFacility,
    canViewPatient,
    canViewRole,
    canViewStaff,
    canViewFacilityUnavailability
} from "@/features/shared/permissions/common-permissions";
import { canViewMedicalHistoryMasterData } from "@/features/shared/permissions/master-data-permissions";
import {
    adminAppointmentsCalendarRoute,
    adminAppointmentsListRoute,
    adminBranchListRoute,
    adminConfigurationsRoute,
    adminDoctorListRoute,
    adminFacilityListRoute,
    adminFacilitySettingsRoute,
    adminFacilityUnavailabilityRoute,
    adminHomeRoute,
    adminMasterMedicalHistoryRoute,
    adminNewAppointmentRoute,
    adminNewPatientRoute,
    adminPatientsListRoute,
    adminRolesListRoute,
    adminStaffsListRoute
} from "@/features/shared/routes/admin-routes";
import { adminNamespace } from "@/i18n/namespaces";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { cn } from "@/ui/utils/cn";
import {
    Briefcase,
    Building,
    Building2,
    CalendarCheck,
    CalendarDays,
    CalendarPlus,
    CalendarX,
    History,
    Home,
    Hospital,
    PanelLeft,
    PanelLeftClose,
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
import "./styles.css";


type IconColorKey =
    | "home" | "appointments" | "patients" | "staff"
    | "administration"
    | "default";

const ICON_CSS_KEYS: Record<IconColorKey, string> = {
    home: "home",
    appointments: "appointments",
    patients: "patients",
    staff: "staff",
    administration: "administration",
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



//#region Sidebar Options
// Code Review: COMPLETED
type SidebarOptions = {
    facilityMgmt: FacilityMgmtOptions;
}


type FacilityMgmtOptions = {
    showAllFacilities: boolean;
}


/*
* Compute all options wrt facility management
* Code Review: COMPLETED
*/
function useFaciliyMgmtOptions(sessionRole: StaffSessionRole): FacilityMgmtOptions {
    const showAllFacilities = canManageAllFacilities(sessionRole);
    return {
        showAllFacilities: showAllFacilities,
    };
}

/*
* Compute all options wrt sidebar
* Code Review: COMPLETED
*/
function useSidebarOptions(sessionRole: StaffSessionRole): SidebarOptions {
    const facilityMgmtOptions = useFaciliyMgmtOptions(sessionRole);
    return {
        facilityMgmt: facilityMgmtOptions,
    };
}
//#endregion



/** Permission checks for sidebar visibility */
function useSidebarPermissions(sessionRole: StaffSessionRole) {
    const hasPermission = (permission: string) => sessionRole.hasPermission(permission);

    // Appointment permissions
    const canViewAppointments = hasPermission(Permissions.ONLINE_APPOINTMENTS_VIEW);
    const canCreateAppointments = hasPermission(Permissions.ONLINE_APPOINTMENTS_CREATE);
    
    // Facility settings permissions
    const canViewFacilitySettings = hasPermission(Permissions.FACILITY_SETTINGS_VIEW);
    
    // Use centralized permission methods from common-permissions.ts
    const canViewAllFacilities = canViewFacility(sessionRole);
    const canViewBranches = canViewBranch(sessionRole);
    const canViewRoles = canViewRole(sessionRole);
    const canViewAppConfig = canViewAppConfiguration(sessionRole);
    const canViewUnavailability = canViewFacilityUnavailability(sessionRole);
    
    // Master data permissions
    const canViewMasterData = canViewMedicalHistoryMasterData(sessionRole);
    
    // Staff permissions - using centralized methods
    const canViewStaffMembers = canViewStaff(sessionRole);
    const canCreateStaffMembers = canCreateStaff(sessionRole);
    
    // Patient permissions - using centralized methods
    const canViewPatients = canViewPatient(sessionRole);
    const canCreatePatients = canCreatePatient(sessionRole);

    return {
        canViewAppointments,
        canCreateAppointments,
        canViewPatients,
        canCreatePatients,
        canViewStaff: canViewStaffMembers,
        canViewRoles,
        canViewMasterData,
        canViewBranches,
        canViewFacilitySettings,
        canViewAllFacilities,
        canViewAppConfig,
        canViewUnavailability,
        showAppointmentsSection: canCreateAppointments || canViewAppointments,
        showPatientsSection: canCreatePatients || canViewPatients,
        showStaffSection: canViewStaffMembers || canViewRoles,
        showAdministrationSection: canViewFacilitySettings || canViewAllFacilities || canViewBranches || canViewAppConfig || canViewUnavailability,
        showNotificationsSection: true, // TODO: Add proper permission check
    };
}


/** Collapsible sidebar with navigation menu */
export function AdminSidebar() {
    const layoutStore = useAdminLayoutStore();
    const sessionStore = useSessionStore();
    const sessionRole = sessionStore.adminUser.sessionRole;
    const { t } = useTranslation(adminNamespace);
    const options = useSidebarOptions(sessionRole);

    const {
        canViewAppointments,
        canCreateAppointments,
        canViewPatients,
        canCreatePatients,
        canViewStaff,
        canViewRoles,
        canViewMasterData,
        canViewFacilitySettings,
        canViewBranches,
        canViewAllFacilities,
        canViewAppConfig,
        canViewUnavailability,
        showAppointmentsSection,
        showPatientsSection,
        showStaffSection,
        showAdministrationSection,
        showNotificationsSection,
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
                                    iconColor="appointments"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewAppointments && (
                                <MenuItem
                                    to={adminAppointmentsListRoute}
                                    label={t("navmenu.all-appointments")}
                                    icon={CalendarCheck}
                                    iconColor="appointments"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewAppointments && (
                                <MenuItem
                                    to={adminAppointmentsCalendarRoute}
                                    label={t("navmenu.calendar-view")}
                                    icon={CalendarDays}
                                    iconColor="appointments"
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
                                    iconColor="patients"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewPatients && (
                                <MenuItem
                                    to={adminPatientsListRoute}
                                    label={t("navmenu.all-patients")}
                                    icon={UsersRound}
                                    iconColor="patients"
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
                                    iconColor="staff"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewRoles && (
                                <MenuItem
                                    to={adminRolesListRoute}
                                    label={t("navmenu.roles")}
                                    icon={ShieldCheck}
                                    iconColor="staff"
                                    isCollapsed={isCollapsed}
                                />
                            )}
                            


                            {/* Master Data */}
                            {canViewMasterData && (
                                <>
                                    <SectionLabel label={t("navmenu.master-data-section-title")} isCollapsed={isCollapsed} />

                                    <MenuItem
                                        to={adminMasterMedicalHistoryRoute}
                                        label={t("navmenu.medical-history")}
                                        icon={History}
                                        iconColor="administration"
                                        isCollapsed={isCollapsed}
                                    />
                                </>
                            )}

                            {/* Administration */}
                            {showAdministrationSection && (
                                <SectionLabel label={t("navmenu.administration-section-title")} isCollapsed={isCollapsed} />
                            )}

                            {canViewAllFacilities && (
                                <MenuItem
                                    to={adminFacilityListRoute}
                                    label={t("navmenu.all-facilities")}
                                    icon={Building2}
                                    iconColor="administration"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewFacilitySettings && (
                                <MenuItem
                                    to={adminFacilitySettingsRoute}
                                    label={t("navmenu.facility-settings")}
                                    icon={Hospital}
                                    iconColor="administration"
                                    isCollapsed={isCollapsed}
                                />
                            )}
                            {canViewBranches && (
                                <MenuItem
                                    to={adminBranchListRoute}
                                    label={t("navmenu.branches")}
                                    icon={Building}
                                    iconColor="administration"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewUnavailability && (
                                <MenuItem
                                    to={adminFacilityUnavailabilityRoute}
                                    label={t("navmenu.facility-unavailability")}
                                    icon={CalendarX}
                                    iconColor="administration"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {canViewAppConfig && (
                                <MenuItem
                                    to={adminConfigurationsRoute}
                                    label={t("navmenu.app-config")}
                                    icon={Sliders}
                                    iconColor="administration"
                                    isCollapsed={isCollapsed}
                                />
                            )}
                        </nav>
                    </aside>
                );
            }}
        </Observer>
    );
}
