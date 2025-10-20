import { Separator } from "@/ui/components/separator";
import clsx from "clsx";
import { Home, Plus, Calendar, User, Users, Shield, Settings, UserRoundCog } from "lucide-react";
import { NavLink } from "react-router";
import styles from "./styles.module.css";
import { useSessionStore } from "@/features/session/context";
import { UserRoleType } from "@/domain/common/models/user-role-type";
import {
    adminHomeRoute,
    adminAppointmentsListRoute,
    adminNewAppointmentRoute,
    adminPatientsListRoute,
    adminNewPatientRoute,
    adminUsersListRoute,
    adminRolesListRoute,
    adminSettingsRoute,
    adminSettingsGeneralRoute,
    adminSettingsConsultationHoursRoute,
    adminSettingsNotificationTemplatesRoute,
    adminMyAppointmentsRoute
} from "@/features/shared/routes/admin-routes";

export function AdminMenuList() {
    const store = useSessionStore();
    const user = store.adminUser;

    if (user.role.type === UserRoleType.DOCTOR) {
        return <DoctorMenuList />;
    } else if (user.role.type === UserRoleType.FRONT_DESK) {
        return <FrontDeskMenuList />;
    } else {
        return <FullAdminMenuList />;
    }
}

function MenuContainer({ children }: { children: React.ReactNode }) {
    return <div className={clsx("flex flex-col", styles.menuList)}>{children}</div>;
}

function DoctorMenuList() {
    return (
        <MenuContainer>
            <NavLinkItem to={adminHomeRoute} label="Home" icon={Home} />
            <NavSeparator />
            <NavSection label="Appointments">
                <NavLinkItem to={adminMyAppointmentsRoute} label="My Appointments" icon={Calendar} />
            </NavSection>
            <NavSeparator />
            <NavSection label="Patients">
                <NavLinkItem to={adminNewPatientRoute} label="New Patient" icon={User} />
                <NavLinkItem to={adminPatientsListRoute} label="All Patients" icon={Users} />
            </NavSection>
        </MenuContainer>
    );
}

function FrontDeskMenuList() {
    return (
        <MenuContainer>
            <NavLinkItem to={adminHomeRoute} label="Home" icon={Home} />
            <NavSeparator />
            <NavSection label="Appointments">
                <NavLinkItem to={adminNewAppointmentRoute} label="New Appointment" icon={Plus} />
                <NavLinkItem to={adminAppointmentsListRoute} label="All Appointments" icon={Calendar} />
            </NavSection>
            <NavSeparator />
            <NavSection label="Patients">
                <NavLinkItem to={adminNewPatientRoute} label="New Patient" icon={User} />
                <NavLinkItem to={adminPatientsListRoute} label="All Patients" icon={Users} />
            </NavSection>
            <NavSeparator />
            <NavSection label="User Management">
                <NavLinkItem to={adminUsersListRoute} label="Users" icon={Users} />
                <NavLinkItem to={adminRolesListRoute} label="Roles" icon={Shield} />
            </NavSection>
            <NavSeparator />
            <NavSection label="Settings">
                <NavLinkItem to={adminSettingsGeneralRoute} label="General Settings" icon={Settings} />
                <NavLinkItem to={adminSettingsConsultationHoursRoute} label="Facility Unavailability" icon={Calendar} />
                <NavLinkItem to={adminSettingsNotificationTemplatesRoute} label="Notification Templates" icon={UserRoundCog} />
            </NavSection>
        </MenuContainer>
    );
}

function FullAdminMenuList() {
    return (
        <MenuContainer>
            <NavLinkItem to={adminHomeRoute} label="Home" icon={Home} />
            <NavSeparator />
            <NavSection label="Appointments">
                <NavLinkItem to={adminNewAppointmentRoute} label="New Appointment" icon={Plus} />
                <NavLinkItem to={adminAppointmentsListRoute} label="All Appointments" icon={Calendar} />
            </NavSection>
            <NavSeparator />
            <NavSection label="Patients">
                <NavLinkItem to={adminNewPatientRoute} label="New Patient" icon={User} />
                <NavLinkItem to={adminPatientsListRoute} label="All Patients" icon={Users} />
            </NavSection>
            <NavSeparator />
            <NavSection label="User Management">
                <NavLinkItem to={adminUsersListRoute} label="Users" icon={Users} />
                <NavLinkItem to={adminRolesListRoute} label="Roles" icon={Shield} />
            </NavSection>
            <NavSeparator />
            <NavSection label="Settings">
                <NavLinkItem to={adminSettingsGeneralRoute} label="General Settings" icon={Settings} />
                <NavLinkItem to={adminSettingsConsultationHoursRoute} label="Facility Unavailability" icon={Calendar} />
                <NavLinkItem to={adminSettingsNotificationTemplatesRoute} label="Notification Templates" icon={UserRoundCog} />
                <NavLinkItem to="/admin/facilities" label="Facility" icon={UserRoundCog} />
            </NavSection>
        </MenuContainer>
    );
}

type NavLinkItemProps = {
    to: string;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
}

function NavLinkItem({ to, label, icon: Icon }: NavLinkItemProps) {
    return (
        <NavLink to={to} className={({ isActive }) => clsx(styles.navItem, { [styles.active]: isActive })}>
            <Icon className={clsx("shrink-0")} size={18} />
            <span className={styles.navItemLabel}>{label}</span>
        </NavLink>
    );
}

function NavSeparator() {
    return <Separator className={styles.navDivider} />;
}

type NavSectionProps = {
    label: string;
    children: React.ReactNode;
}

function NavSection({ label, children }: NavSectionProps) {
    return (
        <div className={styles.navSection}>
            <div className={styles.navSectionLabel}>{label}</div>
            {children}
        </div>
    );
}
