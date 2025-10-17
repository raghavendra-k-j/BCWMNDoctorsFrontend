import { Separator } from "@/ui/components/separator";
import clsx from "clsx";
import { Home, Plus, Calendar, User, Users, Shield, Settings } from "lucide-react";
import { NavLink } from "react-router";
import styles from "./styles.module.css";
import { useSessionStore } from "@/features/session/context";

export function AdminMenuList() {
    const store = useSessionStore();
    const user = store.adminUser;
    const isDoctor = user.role.type.value === "DOCTOR";
    const isFrontDesk = user.role.type.value === "FRONT_DESK";

    if (isDoctor) {
        return <DoctorMenuList />;
    } else if (isFrontDesk) {
        return <FrontDeskMenuList />;
    } else {
        // Fallback, perhaps full admin menu
        return <FullAdminMenuList />;
    }
}

function DoctorMenuList() {
    return (
        <div className={clsx("flex flex-col", styles.menuList)}>
            <NavLinkItem to="/admin/home" label="Home" icon={Home} />
            <NavSeparator />
            <NavSection label="Appointments">
                <NavLinkItem to="/admin/appointments" label="All Appointments" icon={Calendar} />
            </NavSection>
        </div>
    );
}

function FrontDeskMenuList() {
    return (
        <div className={clsx("flex flex-col", styles.menuList)}>
            <NavLinkItem to="/admin/home" label="Home" icon={Home} />
            <NavSeparator />
            <NavSection label="Appointments">
                <NavLinkItem to="/admin/new-appointment" label="New Appointment" icon={Plus} />
                <NavLinkItem to="/admin/appointments" label="All Appointments" icon={Calendar} />
            </NavSection>
            <NavSeparator />
            <NavSection label="Patients">
                <NavLinkItem to="/admin/upsertpatient" label="New Patient" icon={User} />
                <NavLinkItem to="/admin/patients" label="Patients" icon={Users} />
            </NavSection>
        </div>
    );
}

function FullAdminMenuList() {
    return (
        <div className={clsx("flex flex-col", styles.menuList)}>
            <NavLinkItem to="/admin/home" label="Home" icon={Home} />
            <NavSeparator />
            <NavSection label="Appointments">
                <NavLinkItem to="/admin/new-appointment" label="New Appointment" icon={Plus} />
                <NavLinkItem to="/admin/appointments" label="All Appointments" icon={Calendar} />
            </NavSection>
            <NavSeparator />
            <NavSection label="Patients">
                <NavLinkItem to="/admin/upsertpatient" label="New Patient" icon={User} />
                <NavLinkItem to="/admin/patients" label="Patients" icon={Users} />
            </NavSection>
            <NavSeparator />
            <NavSection label="Administration">
                <NavLinkItem to="/admin/users" label="Users" icon={Users} />
                <NavLinkItem to="/admin/roles" label="Roles" icon={Shield} />
                <NavLinkItem to="/admin/settings" label="Settings" icon={Settings} />
            </NavSection>
        </div>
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
