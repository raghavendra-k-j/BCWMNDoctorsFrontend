import { Permissions } from "@/domain/auth/models/permissions";
import { useSessionStore } from "@/features/session/context";
import {
    adminAppointmentsCalendarRoute,
    adminAppointmentsListRoute,
    adminConfigurations,
    adminDoctorListRoute,
    adminFacilitySettings,
    facilitySettings,
    adminFacilityUnavailability,
    adminHomeRoute,
    adminNewAppointmentRoute,
    adminNewPatientRoute,
    adminPatientsListRoute,
    adminRolesListRoute,
    adminStaffsListRoute
} from "@/features/shared/routes/admin-routes";
import { adminNamespace } from "@/i18n/namespaces";
import {
    Calendar,
    CalendarOff,
    CalendarPlus,
    Home,
    Settings,
    Shield,
    Stethoscope,
    UserPlus,
    Users
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
    MenuContainer,
    NavLinkItem,
    NavSection,
    NavSeparator
} from "./menu-components";


//#region AppointmentsSection
function AppointmentsSection() {
    const store = useSessionStore();
    const sessionRole = store.adminUser.sessionRole;
    const { t } = useTranslation(adminNamespace);
    if (!sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_VIEW)) {
        return null;
    }

    return (
        <>
            <NavSeparator />
            <NavSection label={t("navmenu.appointments-section-title")}>
                {/* New Appointment */}
                {sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_CREATE) && (
                    <NavLinkItem
                        to={adminNewAppointmentRoute}
                        label={t("navmenu.new-appointment")}
                        icon={CalendarPlus}
                        end
                    />
                )}

                {/* All Appointments */}
                <NavLinkItem
                    to={adminAppointmentsListRoute}
                    label={sessionRole.type.isDoctor ? t("navmenu.my-appointments") : t("navmenu.all-appointments")}
                    icon={Calendar}
                />

                {/* Calendar View */}
                {sessionRole.type.isDoctor && (
                    <NavLinkItem
                        to={adminAppointmentsCalendarRoute}
                        label={t("navmenu.calendar-view")}
                        icon={Calendar}
                    />
                )}
            </NavSection>
        </>
    );
}
//#endregion


//#region PatientsSection
function PatientsSection() {
    const store = useSessionStore();
    const sessionRole = store.adminUser.sessionRole;
    const { t } = useTranslation(adminNamespace);

    if (!sessionRole.hasPermission(Permissions.PATIENT_VIEW)) {
        return null;
    }

    return (
        <>
            <NavSeparator />
            <NavSection label={t("navmenu.patients-section-title")}>
                {sessionRole.hasPermission(Permissions.PATIENT_CREATE) && (
                    <NavLinkItem
                        to={adminNewPatientRoute}
                        label={t("navmenu.new-patient")}
                        icon={UserPlus}
                    />
                )}
                <NavLinkItem
                    to={adminPatientsListRoute}
                    label={t("navmenu.all-patients")}
                    icon={Users}
                />
            </NavSection>
        </>
    );
}
//#endregion


//#region StaffMgmtSection
function StaffMgmtSection() {
    const store = useSessionStore();
    const sessionRole = store.adminUser.sessionRole;
    const { t } = useTranslation(adminNamespace);

    const canViewStaff = sessionRole.hasPermission(Permissions.STAFF_VIEW);
    const canViewRoles = sessionRole.hasPermission(Permissions.ROLE_VIEW);

    if (!canViewStaff && !canViewRoles) {
        return null;
    }

    return (
        <>
            <NavSeparator />
            <NavSection label={t("navmenu.staff-section-title")}>
                {canViewStaff && (
                    <NavLinkItem
                        to={adminStaffsListRoute}
                        label={t("navmenu.all-staffs")}
                        icon={Users}
                    />
                )}
                {canViewStaff && (
                    <NavLinkItem
                        to={adminDoctorListRoute}
                        label={t("navmenu.doctors")}
                        icon={Stethoscope}
                    />
                )}
                {canViewRoles && (
                    <NavLinkItem
                        to={adminRolesListRoute}
                        label={t("navmenu.roles")}
                        icon={Shield}
                    />
                )}
            </NavSection>
        </>
    );
}
//#endregion
//#region FacilityManagementSection
function FacilityManagementSection() {
    const store = useSessionStore();
    const sessionRole = store.adminUser.sessionRole;
    const { t } = useTranslation(adminNamespace);

    const canViewFacilitySettings = sessionRole.hasPermission(
        Permissions.FACILITY_SETTINGS_VIEW
    );

    if (!canViewFacilitySettings) {
        return null;
    }

    return (
        <>
            <NavSeparator />
            <NavSection label={t("navmenu.facility-management-section-title")}>
                {/* New Facility */}
                <NavLinkItem
                    to={facilitySettings}
                    label={t("navmenu.new-facility")}
                    icon={Settings}
                    end
                />

            </NavSection>
        </>
    );
}
//#endregion


//#region AdministrationSection
function AdministrationSection() {
    const store = useSessionStore();
    const sessionRole = store.adminUser.sessionRole;
    const { t } = useTranslation(adminNamespace);

    const canViewFacilitySettings = sessionRole.hasPermission(Permissions.FACILITY_SETTINGS_VIEW);
    if (!canViewFacilitySettings) {
        return null;
    }

    return (
        <>
            <NavSeparator />
            <NavSection label={t("navmenu.administration-section-title")}>
                {canViewFacilitySettings && (
                    <NavLinkItem
                        to={adminFacilitySettings}
                        label={t("navmenu.facility-settings")}
                        icon={Settings}
                    />
                )}
                {canViewFacilitySettings && (
                    <NavLinkItem
                        to={adminFacilityUnavailability}
                        label={t("navmenu.facility-unavailability")}
                        icon={CalendarOff}
                    />
                )}
                <NavLinkItem
                    to={adminConfigurations}
                    label={t("navmenu.app-config")}
                    icon={Settings}
                />
            </NavSection>
        </>
    );
}
//#endregion


//#region AdminMenuList
export function AdminMenuList() {
    const { t } = useTranslation(adminNamespace);
    return (
        <MenuContainer>
            <NavLinkItem
                to={adminHomeRoute}
                label={t("navmenu.home")}
                icon={Home}
            />
            <AppointmentsSection />
            <PatientsSection />
            <StaffMgmtSection />
            <FacilityManagementSection />
            <AdministrationSection />
        </MenuContainer>
    );
}
//#endregion