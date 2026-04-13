/**
 * Admin Sidebar - Collapsible navigation with permission-based menu items
 * Code Review: COMPLETED
 */

import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";
import {
    AppSidebar,
    SidebarMenuItem,
    SidebarSectionLabel,
} from "@/features/common/app-layout";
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
    adminMyProfileRoute,
    adminRolesListRoute,
    adminStaffsListRoute
} from "@/features/shared/routes/admin-routes";
import { adminNamespace, baseNamespace } from "@/i18n/namespaces";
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
    ShieldCheck,
    Sliders,
    Stethoscope,
    UserCircle,
    UserPlus,
    UsersRound
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMediaQuery } from "react-responsive";
import { useTranslation } from "react-i18next";
import { useAdminLayoutStore } from "./context";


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
    const { t: tBase } = useTranslation(baseNamespace);
    const isLgUp = useMediaQuery({ minWidth: 1024 });

    // Compute all display options in one place
    const options = useSidebarOptions(sessionRole);

    return (
        <Observer>
            {() => {
                const isCollapsed = layoutStore.isSidebarCollapsed;
                const menuIsCollapsed = isLgUp ? isCollapsed : false;
                const closeActiveDrawerItem = () => layoutStore.closeDrawer();

                return (
                    <AppSidebar
                        isCollapsed={isCollapsed}
                        onToggleCollapse={() => layoutStore.toggleSidebar()}
                        isDrawerOpen={layoutStore.isDrawerOpen}
                        onCloseDrawer={() => layoutStore.closeDrawer()}
                        collapseLabel={t("navmenu.collapse", { defaultValue: "Collapse Sidebar" })}
                        expandLabel={t("navmenu.expand", { defaultValue: "Expand Sidebar" })}
                        drawerTitle="Menu"
                        drawerDescription={t("navMenu.description", { defaultValue: "Admin navigation menu" })}
                    >
                            {/* Dashboard */}
                            <SidebarMenuItem
                                to={adminHomeRoute}
                                label={tBase("profile.actions.dashboard")}
                                icon={Home}
                                iconColor="home"
                                isCollapsed={menuIsCollapsed}
                                end
                                onActiveClick={closeActiveDrawerItem}
                            />

                            <SidebarMenuItem
                                to={adminMyProfileRoute}
                                label={t("navmenu.my-profile")}
                                icon={UserCircle}
                                iconColor="home"
                                isCollapsed={menuIsCollapsed}
                                onActiveClick={closeActiveDrawerItem}
                            />

                            {/* Appointments */}
                            {options.showAppointmentsSection && (
                                <SidebarSectionLabel label={t("navmenu.appointments-section-title")} isCollapsed={menuIsCollapsed} />
                            )}

                            {options.showNewAppointment && (
                                <SidebarMenuItem
                                    to={adminNewAppointmentRoute}
                                    label={t("navmenu.new-appointment")}
                                    icon={CalendarPlus}
                                    iconColor="appointments"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {options.showAllAppointments && (
                                <SidebarMenuItem
                                    to={adminAppointmentsListRoute}
                                    label={sessionRole.type.isDoctor ? t("navmenu.my-appointments") : t("navmenu.all-appointments")}
                                    icon={CalendarCheck}
                                    iconColor="appointments"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {options.showAllAppointments && (
                                <SidebarMenuItem
                                    to={adminAppointmentsCalendarRoute}
                                    label={t("navmenu.calendar-view")}
                                    icon={CalendarDays}
                                    iconColor="appointments"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {/* Patients */}
                            {options.showPatientsSection && (
                                <SidebarSectionLabel label={t("navmenu.patients-section-title")} isCollapsed={menuIsCollapsed} />
                            )}

                            {options.showNewPatient && (
                                <SidebarMenuItem
                                    to={adminNewPatientRoute}
                                    label={t("navmenu.new-patient")}
                                    icon={UserPlus}
                                    iconColor="patients"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {options.showAllPatients && (
                                <SidebarMenuItem
                                    to={adminPatientsListRoute}
                                    label={t("navmenu.all-patients")}
                                    icon={UsersRound}
                                    iconColor="patients"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {/* Staff */}
                            {options.showStaffSection && (
                                <SidebarSectionLabel label={t("navmenu.staff-section-title")} isCollapsed={menuIsCollapsed} />
                            )}

                            {options.showAllStaffs && (
                                <SidebarMenuItem
                                    to={adminStaffsListRoute}
                                    label={t("navmenu.all-staffs")}
                                    icon={Briefcase}
                                    iconColor="staff"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {options.showAllStaffs && (
                                <SidebarMenuItem
                                    to={adminDoctorListRoute}
                                    label={t("navmenu.doctors")}
                                    icon={Stethoscope}
                                    iconColor="staff"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {options.showRoles && (
                                <SidebarMenuItem
                                    to={adminRolesListRoute}
                                    label={t("navmenu.roles")}
                                    icon={ShieldCheck}
                                    iconColor="staff"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {/* Master Data */}
                            {options.showMasterDataSection && (
                                <>
                                    <SidebarSectionLabel label={t("navmenu.master-data-section-title")} isCollapsed={menuIsCollapsed} />


                                    {options.showMedicalHistory && (
                                        <SidebarMenuItem
                                            to={adminMasterMedicalHistoryRoute}
                                            label={t("navmenu.medical-history")}
                                            icon={History}
                                            iconColor="administration"
                                            isCollapsed={menuIsCollapsed}
                                            onActiveClick={closeActiveDrawerItem}
                                        />
                                    )}
                                </>
                            )}

                            {/* Administration */}
                            {options.showAdministrationSection && (
                                <SidebarSectionLabel label={t("navmenu.administration-section-title")} isCollapsed={menuIsCollapsed} />
                            )}

                            {options.showAllFacilities && (
                                <SidebarMenuItem
                                    to={adminFacilityListRoute}
                                    label={t("navmenu.all-facilities")}
                                    icon={Building2}
                                    iconColor="administration"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {options.showFacilitySettings && (
                                <SidebarMenuItem
                                    to={adminFacilitySettingsRoute}
                                    label={t("navmenu.facility-settings")}
                                    icon={Hospital}
                                    iconColor="administration"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {options.showBranches && (
                                <SidebarMenuItem
                                    to={adminBranchListRoute}
                                    label={t("navmenu.branches")}
                                    icon={Building}
                                    iconColor="administration"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {options.showFacilityUnavailability && (
                                <SidebarMenuItem
                                    to={adminFacilityUnavailabilityRoute}
                                    label={t("navmenu.facility-unavailability")}
                                    icon={CalendarX}
                                    iconColor="administration"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}

                            {options.showAppConfiguration && (
                                <SidebarMenuItem
                                    to={adminConfigurationsRoute}
                                    label={t("navmenu.app-config")}
                                    icon={Sliders}
                                    iconColor="administration"
                                    isCollapsed={menuIsCollapsed}
                                    onActiveClick={closeActiveDrawerItem}
                                />
                            )}
                    </AppSidebar>
                );
            }}
        </Observer>
    );
}
//#endregion
