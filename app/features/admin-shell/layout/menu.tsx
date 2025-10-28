import { UserRoleType } from "@/domain/common/models/user-role-type";
import { useSessionStore } from "@/features/session/context";
import {
    adminAppointmentsListRoute,
    adminHomeRoute,
    adminNewAppointmentRoute,
    adminNewPatientRoute,
    adminPatientsListRoute,
    adminRolesListRoute,
    adminSettingsConsultationHoursRoute,
    adminSettingsNotificationTemplatesRoute,
    adminSettingsNotificationSettingsEmailRoute,
    adminSettingsNotificationSettingsSMSRoute,
    adminSettingsNotificationSettingsWhatsappRoute,
    adminMyAppointmentsRoute,
    adminNotificationsEmailConfigRoute,
    adminNotificationsEmailTemplatesEditRoute,
    adminNotificationsEmailTemplatesRoute,
    adminSettingsGeneralRoute,
    adminUsersListRoute
} from "@/features/shared/routes/admin-routes";
import { Separator } from "@/ui/components/separator";
import clsx from "clsx";
import { Calendar, ChevronDown, Home, Plus, Settings, Shield, User, UserRoundCog, Users } from "lucide-react";
import { NavLink, Navigate } from "react-router";
import styles from "./styles.module.css";
import { useState, useEffect } from "react";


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

// Add this new component for role-based redirect
export function AdminRoleBasedRedirect() {
    const store = useSessionStore();
    const user = store.adminUser;

    if (user.role.type === UserRoleType.DOCTOR) {
        return <Navigate to="/admin/doctordashboard" replace />;
    } else {
        return <Navigate to="/admin/home" replace />;
    }
}


function MenuContainer({ children }: { children: React.ReactNode }) {
    return <div className={clsx("flex flex-col", styles.menuList)}>{children}</div>;
}


function DoctorMenuList() {
    return (
        <MenuContainer>
            <NavLinkItem to="/admin/doctordashboard" label="Dashboard" icon={Home} />
            <NavSeparator />
            <NavSection label="Online Appointments">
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
            <NavSection label="Online Appointments">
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
                <NotificationSubMenu />
            </NavSection>
        </MenuContainer>
    );
}


function FullAdminMenuList() {
    return (
        <MenuContainer>
            <NavLinkItem to={adminHomeRoute} label="Home" icon={Home} />
            <NavSeparator />
            <NavSection label="Online Appointments">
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
                <NotificationSubMenu />
                <NavLinkItem to="/admin/facilities" label="Facility" icon={UserRoundCog} />
            </NavSection>
        </MenuContainer>
    );
}


function NotificationSubMenu() {
    const [isExpanded, setIsExpanded] = useState(false);


    return (
        <NavSubMenu
            label="Notifications"
            icon={UserRoundCog}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            <ChannelsSubMenu />
            <SMSSubMenu />
            <EmailSubMenu />
            <WhatsAppSubMenu />
        </NavSubMenu>
    );
}


function ChannelsSubMenu() {
    const [isExpanded, setIsExpanded] = useState(false);


    return (
        <NavSubMenu
            label="Channels"
            icon={UserRoundCog}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            <NavLinkItem to="notifications-list" label="Use Cases" icon={UserRoundCog} />
        </NavSubMenu>
    );
}


function SMSSubMenu() {
    const [isExpanded, setIsExpanded] = useState(false);


    return (
        <NavSubMenu
            label="SMS"
            icon={UserRoundCog}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            <NavLinkItem to="/admin/sms-config-setting" label="SMS Configuration" icon={UserRoundCog} />
            <NavLinkItem to="/admin/sms-templates" label="SMS Templates" icon={UserRoundCog} />
        </NavSubMenu>
    );
}


function EmailSubMenu() {
    const [isExpanded, setIsExpanded] = useState(false);


    return (
        <NavSubMenu
            label="Email"
            icon={UserRoundCog}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            <NavLinkItem to={adminNotificationsEmailConfigRoute} label="Email Configuration" icon={UserRoundCog} />
            <NavLinkItem to={adminNotificationsEmailTemplatesRoute} label="Email Templates" icon={UserRoundCog} />
        </NavSubMenu>
    );
}


function WhatsAppSubMenu() {
    const [isExpanded, setIsExpanded] = useState(false);


    return (
        <NavSubMenu
            label="WhatsApp"
            icon={UserRoundCog}
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded((s) => !s)}
        >
            <NavLinkItem to="/admin/whatsapp-config-settings" label="WhatsApp Configuration" icon={UserRoundCog} />
            <NavLinkItem to="/admin/whatsapp-templates" label="WhatsApp Templates" icon={UserRoundCog} />
        </NavSubMenu>
    );
}


type NavLinkItemProps = {
    to: string;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    className?: string;
}


function NavLinkItem({ to, label, icon: Icon, className }: NavLinkItemProps) {
    return (
        <NavLink to={to} className={({ isActive }) => clsx(styles.navItem, className, { [styles.active]: isActive })}>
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


type NavSubMenuProps = {
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
    isExpanded: boolean;
    onToggle: () => void;
    children: React.ReactNode;
}


function NavSubMenu({ label, icon: Icon, isExpanded, onToggle, children }: NavSubMenuProps) {
    return (
        <div>
            <div className={styles.navSubMenu} onClick={onToggle}>
                <Icon className="shrink-0" size={18} />
                <span className={styles.navItemLabel}>{label}</span>
                <ChevronDown className={clsx("ml-auto", { "rotate-180": isExpanded })} size={16} />
            </div>
            {isExpanded && <div className={styles.navSubItems}>{children}</div>}
        </div>
    );
}
