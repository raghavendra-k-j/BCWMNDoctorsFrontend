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
    adminHomeRoute,
    adminNewAppointmentRoute,
    adminNewPatientRoute,
    adminPatientsListRoute,
    adminRolesListRoute,
    adminStaffsListRoute,
    allFacilities,
    facilitySettings
} from "@/features/shared/routes/admin-routes";
import { adminNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import {
    Briefcase,
    CalendarCheck,
    CalendarDays,
    CalendarPlus,
    Home,
    Settings,
    ShieldCheck,
    Sliders,
    Stethoscope,
    UserPlus,
    UsersRound,
    Building,
    Building2,
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import { useAdminLayoutStore } from "./context";
import "./styles.css";


// Icon color keys
type IconColorKey = 
    | "home" | "newAppointment" | "allAppointments" | "calendar" 
    | "newPatient" | "allPatients" | "staff" | "doctor" 
    | "role" | "settings" | "config" | "default";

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
    return (
        <NavLink
            to={to}
            end={end}
            className={({ isActive }) => cn(
                "sidebar-item",
                isActive && "sidebar-item--active",
                isCollapsed && "sidebar-item--collapsed"
            )}
        >
            <Icon className={cn("sidebar-item__icon", ICON_COLORS[iconColor])} />
            {!isCollapsed && <span className="sidebar-item__label">{label}</span>}
        </NavLink>
    );
}


// Section label or divider
function SectionLabel({ label, isCollapsed }: { label: string; isCollapsed: boolean }) {
    if (isCollapsed) {
        return <div className="sidebar-section-divider" />;
    }
    return <div className="sidebar-section">{label}</div>;
}


// Main sidebar component
export function AdminSidebar() {
    const layoutStore = useAdminLayoutStore();
    const sessionStore = useSessionStore();
    const sessionRole = sessionStore.adminUser.sessionRole;
    const { t } = useTranslation(adminNamespace);

    // Permission checks
    const hasPermission = (permission: string) => sessionRole.hasPermission(permission);
    const canViewAppointments = hasPermission(Permissions.ONLINE_APPOINTMENTS_VIEW);
    const canCreateAppointments = hasPermission(Permissions.ONLINE_APPOINTMENTS_CREATE);
    const canViewPatients = hasPermission(Permissions.PATIENT_VIEW);
    const canCreatePatients = hasPermission(Permissions.PATIENT_CREATE);
    const canViewStaff = hasPermission(Permissions.STAFF_VIEW);
    const canViewRoles = hasPermission(Permissions.ROLE_VIEW);
    const canViewFacilitySettings = hasPermission(Permissions.FACILITY_SETTINGS_VIEW);

    return (
        <Observer>
            {() => {
                const isCollapsed = layoutStore.isSidebarCollapsed;

                return (
                    <aside className={cn(
                        "admin-sidebar",
                        isCollapsed ? "admin-sidebar--collapsed" : "admin-sidebar--expanded"
                    )}>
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
                            <SectionLabel label={t("navmenu.appointments-section-title")} isCollapsed={isCollapsed} />
                            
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
                            <SectionLabel label={t("navmenu.patients-section-title")} isCollapsed={isCollapsed} />
                            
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
                            <SectionLabel label={t("navmenu.staff-section-title")} isCollapsed={isCollapsed} />
                            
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

                            {/* Facility Settings*/}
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
                                    label= "All Facilities"
                                    icon={Building2}
                                    iconColor="settings"
                                    isCollapsed={isCollapsed}   
                                />
                                
                            )}
                            {/* Settings */}
                            <SectionLabel label={t("navmenu.settings-section-title")} isCollapsed={isCollapsed} />
                            {canViewFacilitySettings && (
                                <MenuItem
                                    to={adminFacilitySettings}
                                    label={t("navmenu.facility-settings")}
                                    icon={Settings}
                                    iconColor="settings"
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
