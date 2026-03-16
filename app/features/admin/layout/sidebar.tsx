/**
 * Admin Sidebar - Collapsible navigation with permission-based menu items
 * Code Review: COMPLETED
 */

import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";
import { useSessionStore } from "@/features/session/context";
import {
    canChangeFacilityAppConfiguration,
    canCreateAppt,
    canCreatePatient,
    canEditFacilitySettings,
    canManageAllFacilities,
    canViewAppt,
    canViewBranch,
    canViewFacilityUnavailability,
    canViewMedicalHistoryMasterData,
    canViewPatient,
    canViewRole,
    canViewStaff
} from "@/features/shared/permissions";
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
    adminStaffDetailsProfileRoute,
    adminStaffsListRoute
} from "@/features/shared/routes/admin-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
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
    UserCircle,
    UserPlus,
    UsersRound
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { NavLink, useMatch, useResolvedPath } from "react-router";
import { useAdminLayoutStore } from "./context";
import "./styles.css";


//#region Types
type IconColorKey = "home" | "appointments" | "patients" | "staff" | "administration" | "default";

type MenuItemProps = {
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor?: IconColorKey;
    end?: boolean;
    isCollapsed: boolean;
};
//#endregion


//#region Components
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

    const iconStyle = {
        color: `var(--sidebar-icon-${iconColor}-fg)`,
        backgroundColor: `var(--sidebar-icon-${iconColor}-bg)`
    };

    const itemStyle = isActive ? {
        backgroundColor: `var(--sidebar-icon-${iconColor}-bg)`,
        borderLeftColor: `var(--sidebar-icon-${iconColor}-fg)`,
        color: "#fff"
    } : undefined;

    const link = (
        <NavLink to={to} end={end} className={cn(className, "cursor-pointer")} style={itemStyle}>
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


/** Sidebar toggle button with tooltip when collapsed */
function SidebarToggleButton({ isCollapsed, onToggle, collapseLabel, expandLabel }: {
    isCollapsed: boolean;
    onToggle: () => void;
    collapseLabel: string;
    expandLabel: string;
}) {
    const button = (
        <button
            onClick={onToggle}
            className={cn(
                "flex items-center rounded-[var(--sidebar-item-radius)] transition-colors cursor-pointer",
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
                        {collapseLabel}
                    </span>
                </>
            )}
        </button>
    );

    if (isCollapsed) {
        return (
            <TooltipView
                trigger={button}
                content={expandLabel}
                contentProps={{ side: "right" }}
            />
        );
    }

    return button;
}
//#endregion


//#region Hooks
/** Permission checks and options for sidebar visibility */
function useSidebarOptions(sessionRole: StaffSessionRole) {
    // Appointment permissions/flags
    const showNewAppointment = canCreateAppt(sessionRole);
    const showAllAppointments = canViewAppt(sessionRole);
    const showAppointmentsSection = showNewAppointment || showAllAppointments;

    // Patient permissions/flags
    const showNewPatient = canCreatePatient(sessionRole);
    const showAllPatients = canViewPatient(sessionRole);
    const showPatientsSection = showNewPatient || showAllPatients;

    // Staff permissions/flags
    const showAllStaffs = canViewStaff(sessionRole);
    const showRoles = canViewRole(sessionRole);
    const showStaffSection = showAllStaffs || showRoles;

    // Master Data permissions/flags
    const showMedicalHistory = canViewMedicalHistoryMasterData(sessionRole);
    const showMasterDataSection = showMedicalHistory;

    // Administration permissions/flags
    const showAllFacilities = canManageAllFacilities(sessionRole);
    const showFacilitySettings = canEditFacilitySettings(sessionRole);
    const showBranches = canViewBranch(sessionRole);
    const showFacilityUnavailability = canViewFacilityUnavailability(sessionRole);
    const showAppConfiguration = canChangeFacilityAppConfiguration(sessionRole);

    const showAdministrationSection =
        showAllFacilities ||
        showFacilitySettings ||
        showBranches ||
        showFacilityUnavailability ||
        showAppConfiguration;

    return {
        // Sections
        showAppointmentsSection,
        showPatientsSection,
        showStaffSection,
        showMasterDataSection,
        showAdministrationSection,

        // Items - Appointments
        showNewAppointment,
        showAllAppointments,

        // Items - Patients
        showNewPatient,
        showAllPatients,

        // Items - Staff
        showAllStaffs,
        showRoles,

        // Items - Master Data
        showMedicalHistory,

        // Items - Administration
        showAllFacilities,
        showFacilitySettings,
        showBranches,
        showFacilityUnavailability,
        showAppConfiguration,
    };
}
//#endregion


//#region Main Component
/** Collapsible sidebar with navigation menu */
export function AdminSidebar() {
    const layoutStore = useAdminLayoutStore();
    const sessionStore = useSessionStore();
    const sessionRole = sessionStore.adminUser.sessionRole;
    const { t } = useTranslation(adminNamespace);

    // Compute all display options in one place
    const options = useSidebarOptions(sessionRole);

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
                            <SidebarToggleButton
                                isCollapsed={isCollapsed}
                                onToggle={() => layoutStore.toggleSidebar()}
                                collapseLabel={t("navmenu.collapse", { defaultValue: "Collapse Sidebar" })}
                                expandLabel={t("navmenu.expand", { defaultValue: "Expand Sidebar" })}
                            />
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

                            <MenuItem
                                to={buildRouteUrl(adminStaffDetailsProfileRoute, { pathParams: { staffId: sessionStore.adminUser.staffId } })}
                                label={t("navmenu.my-profile")}
                                icon={UserCircle}
                                iconColor="home"
                                isCollapsed={isCollapsed}
                            />

                            {/* Appointments */}
                            {options.showAppointmentsSection && (
                                <SectionLabel label={t("navmenu.appointments-section-title")} isCollapsed={isCollapsed} />
                            )}

                            {options.showNewAppointment && (
                                <MenuItem
                                    to={adminNewAppointmentRoute}
                                    label={t("navmenu.new-appointment")}
                                    icon={CalendarPlus}
                                    iconColor="appointments"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {options.showAllAppointments && (
                                <MenuItem
                                    to={adminAppointmentsListRoute}
                                    label={sessionRole.type.isDoctor ? t("navmenu.my-appointments") : t("navmenu.all-appointments")}
                                    icon={CalendarCheck}
                                    iconColor="appointments"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {options.showAllAppointments && (
                                <MenuItem
                                    to={adminAppointmentsCalendarRoute}
                                    label={t("navmenu.calendar-view")}
                                    icon={CalendarDays}
                                    iconColor="appointments"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {/* Patients */}
                            {options.showPatientsSection && (
                                <SectionLabel label={t("navmenu.patients-section-title")} isCollapsed={isCollapsed} />
                            )}

                            {options.showNewPatient && (
                                <MenuItem
                                    to={adminNewPatientRoute}
                                    label={t("navmenu.new-patient")}
                                    icon={UserPlus}
                                    iconColor="patients"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {options.showAllPatients && (
                                <MenuItem
                                    to={adminPatientsListRoute}
                                    label={t("navmenu.all-patients")}
                                    icon={UsersRound}
                                    iconColor="patients"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {/* Staff */}
                            {options.showStaffSection && (
                                <SectionLabel label={t("navmenu.staff-section-title")} isCollapsed={isCollapsed} />
                            )}

                            {options.showAllStaffs && (
                                <MenuItem
                                    to={adminStaffsListRoute}
                                    label={t("navmenu.all-staffs")}
                                    icon={Briefcase}
                                    iconColor="staff"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {options.showAllStaffs && (
                                <MenuItem
                                    to={adminDoctorListRoute}
                                    label={t("navmenu.doctors")}
                                    icon={Stethoscope}
                                    iconColor="staff"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {options.showRoles && (
                                <MenuItem
                                    to={adminRolesListRoute}
                                    label={t("navmenu.roles")}
                                    icon={ShieldCheck}
                                    iconColor="staff"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {/* Master Data */}
                            {options.showMasterDataSection && (
                                <>
                                    <SectionLabel label={t("navmenu.master-data-section-title")} isCollapsed={isCollapsed} />

                                    {options.showMedicalHistory && (
                                        <MenuItem
                                            to={adminMasterMedicalHistoryRoute}
                                            label={t("navmenu.medical-history")}
                                            icon={History}
                                            iconColor="administration"
                                            isCollapsed={isCollapsed}
                                        />
                                    )}
                                </>
                            )}

                            {/* Administration */}
                            {options.showAdministrationSection && (
                                <SectionLabel label={t("navmenu.administration-section-title")} isCollapsed={isCollapsed} />
                            )}

                            {options.showAllFacilities && (
                                <MenuItem
                                    to={adminFacilityListRoute}
                                    label={t("navmenu.all-facilities")}
                                    icon={Building2}
                                    iconColor="administration"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {options.showFacilitySettings && (
                                <MenuItem
                                    to={adminFacilitySettingsRoute}
                                    label={t("navmenu.facility-settings")}
                                    icon={Hospital}
                                    iconColor="administration"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {options.showBranches && (
                                <MenuItem
                                    to={adminBranchListRoute}
                                    label={t("navmenu.branches")}
                                    icon={Building}
                                    iconColor="administration"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {options.showFacilityUnavailability && (
                                <MenuItem
                                    to={adminFacilityUnavailabilityRoute}
                                    label={t("navmenu.facility-unavailability")}
                                    icon={CalendarX}
                                    iconColor="administration"
                                    isCollapsed={isCollapsed}
                                />
                            )}

                            {options.showAppConfiguration && (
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
//#endregion
