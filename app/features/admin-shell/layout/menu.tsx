import { Separator } from "@/ui/components/separator";
import clsx from "clsx";
import { Home, Plus, CalendarDays, Calendar, Clock, User, Users, Shield, Building, Settings, LogOut } from "lucide-react";
import { UserRoundCog } from 'lucide-react';
import { NavLink } from "react-router";
import styles from "./styles.module.css";

export function AdminMenuList() {
    return (
        <div className={clsx("flex flex-col", styles.menuList)}>
            <NavLinkItem to="/admin/home" label="Home" icon={Home} />
            <NavSeparator />
            <NavSection label="Appointments">
                <NavLinkItem to="/admin/new-appointment" label="New Appointment" icon={Plus} />
                <NavLinkItem to="/admin/myappointments" label="My Appointments" icon={CalendarDays} />
                <NavLinkItem to="/admin/appointments" label="All Appointments" icon={Calendar} />
                <NavLinkItem to="/admin/availability-calendar" label="Practitioners Calendar" icon={Clock} />
                <NavLinkItem to="/admin/my-availability" label="My Availability" icon={Calendar} />
            </NavSection>
            <NavSeparator />
            <NavSection label="Facilities">
                <NavLinkItem to="/admin/facilities" label="Facility" icon={UserRoundCog} />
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
