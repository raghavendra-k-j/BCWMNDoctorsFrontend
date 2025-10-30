// import { StaffRoleType } from "@/domain/common/models/staff-role-type";
// import { useSessionStore } from "@/features/session/context";
// import {
//     adminAppointmentsListRoute,
//     adminDoctorsListRoute,
//     adminHomeRoute,
//     adminInventoryListRoute,
//     adminNewAppointmentRoute,
//     adminNewPatientRoute,
//     adminNotificationsEmailConfigRoute,
//     adminNotificationsEmailTemplatesRoute,
//     adminNotificationsmsConfigRoute,
//     adminNotificationSmsTemplatesRoute,
//     adminNotificationswhattsappConfigRoute,
//     adminNotificationswhattsappTemplatesRoute,
//     adminPatientsListRoute,
//     adminRolesListRoute,
//     adminSettingsConsultationHoursRoute,
//     adminUsersListRoute
// } from "@/features/shared/routes/admin-routes";
// import { Separator } from "@/ui/components/separator";
// import clsx from "clsx";
// import { useTranslation } from 'react-i18next';
// import { Bell, Calendar, CalendarOff, ChevronDown, Edit, Home, Mail, MessageCircle, Plus, Shield, Smartphone, User, UserRoundCog, Users } from "lucide-react";
// import { useState } from "react";
// import { NavLink } from "react-router";
// import styles from "./styles.module.css";

// export function AdminMenuList() {
//     const store = useSessionStore();
//     const user = store.adminUser;

//     if (user.role.type === StaffRoleType.DOCTOR) {
//         return <DoctorMenuList />;
//     } else if (user.role.type === StaffRoleType.FRONT_DESK) {
//         return <FrontDeskMenuList />;
//     } else {
//         return <FullAdminMenuList />;
//     }
// }

// function MenuContainer({ children }: { children: React.ReactNode }) {
//     return <div className={clsx("flex flex-col", styles.menuList)}>{children}</div>;
// }

// function DoctorMenuList() {
//     const { t } = useTranslation('admin');

//     return (
//         <MenuContainer>
//             <NavLinkItem to={adminHomeRoute} label={t('menu_home')} icon={Home} />
//             <NavSeparator />
//             <NavSection label={t('menu_section_online_appointments')}>
//                 <NavLinkItem to={adminAppointmentsListRoute} label={t('menu_my_appointments')} icon={Calendar} />
//             </NavSection>
//             <NavSeparator />
//             <NavSection label={t('menu_section_patients')}>
//                 <NavLinkItem to={adminNewPatientRoute} label={t('menu_new_patient')} icon={User} />
//                 <NavLinkItem to={adminPatientsListRoute} label={t('menu_all_patients')} icon={Users} />
//             </NavSection>
//         </MenuContainer>
//     );
// }

// function FrontDeskMenuList() {
//     const { t } = useTranslation('admin');

//     return (
//         <MenuContainer>
//             <NavLinkItem to={adminHomeRoute} label={t('menu_home')} icon={Home} />
//             <NavSeparator />
//             <NavSection label={t('menu_section_online_appointments')}>
//                 <NavLinkItem to={adminNewAppointmentRoute} label={t('menu_new_appointment')} icon={Plus} end />
//                 <NavLinkItem to={adminAppointmentsListRoute} label={t('menu_all_appointments')} icon={Calendar} />
//             </NavSection>
//             <NavSeparator />
//             <NavSection label={t('menu_section_patients')}>
//                 <NavLinkItem to={adminNewPatientRoute} label={t('menu_new_patient')} icon={User} />
//                 <NavLinkItem to={adminPatientsListRoute} label={t('menu_all_patients')} icon={Users} />
//             </NavSection>
//             <NavSeparator />
//             <UserManagementSection />
//             <NavSeparator />
//             <NavSection label={t('menu_section_settings')}>
//                 <NavLinkItem to={adminSettingsConsultationHoursRoute} label={t('menu_offline_hours')} icon={CalendarOff} />
//                 <NotificationSubMenu />
//             </NavSection>
//         </MenuContainer>
//     );
// }

// function FullAdminMenuList() {
//     const { t } = useTranslation('admin');

//     return (
//         <MenuContainer>
//             <NavLinkItem to={adminHomeRoute} label={t('menu_home')} icon={Home} />
//             <NavSeparator />
//             <NavSection label={t('menu_section_online_appointments')}>
//                 <NavLinkItem to={adminNewAppointmentRoute} label={t('menu_new_appointment')} icon={Plus} end={true} />
//                 <NavLinkItem to={adminAppointmentsListRoute} label={t('menu_all_appointments')} icon={Calendar} />
//             </NavSection>
//             <NavSeparator />
//             <NavSection label={t('menu_section_patients')}>
//                 <NavLinkItem to={adminNewPatientRoute} label={t('menu_new_patient')} icon={User} />
//                 <NavLinkItem to={adminPatientsListRoute} label={t('menu_all_patients')} icon={Users} />
//             </NavSection>
//             <NavSeparator />
//             <UserManagementSection />
//             <NavSeparator />
//             <NavSection label={t('menu_section_settings')}>
//                 <NavLinkItem to={adminSettingsConsultationHoursRoute} label={t('menu_offline_hours')} icon={CalendarOff} />
//                 <NotificationSubMenu />
//                 <NavLinkItem to="/admin/facilities" label={t('menu_facility')} icon={UserRoundCog} />
//             </NavSection>
//         </MenuContainer>
//     );
// }

// function NotificationSubMenu() {
//     const { t } = useTranslation('admin');

//     const [isExpanded, setIsExpanded] = useState(false);

//     return (
//         <NavSubMenu
//             label={t('menu_submenu_notifications')}
//             icon={Bell}
//             isExpanded={isExpanded}
//             onToggle={() => setIsExpanded((s) => !s)}
//         >
//             <ChannelsSubMenu />
//             <SMSSubMenu />
//             <EmailSubMenu />
//             <WhatsAppSubMenu />
//         </NavSubMenu>
//     );
// }

// function ChannelsSubMenu() {
//     const { t } = useTranslation('admin');

//     const [isExpanded, setIsExpanded] = useState(false);

//     return (
//         <NavSubMenu
//             label={t('menu_submenu_channels')}
//             icon={Bell}
//             isExpanded={isExpanded}
//             onToggle={() => setIsExpanded((s) => !s)}
//         >
//             <NavLinkItem to={adminInventoryListRoute} label={t('menu_use_cases')} icon={Edit} />
//         </NavSubMenu>
//     );
// }

// function SMSSubMenu() {
//     const { t } = useTranslation('admin');

//     const [isExpanded, setIsExpanded] = useState(false);

//     return (
//         <NavSubMenu
//             label={t('menu_submenu_sms')}
//             icon={Smartphone}
//             isExpanded={isExpanded}
//             onToggle={() => setIsExpanded((s) => !s)}
//         >
//             <NavLinkItem to={adminNotificationsmsConfigRoute} label={t('menu_sms_configuration')} icon={Edit} />
//             <NavLinkItem to={adminNotificationSmsTemplatesRoute} label={t('menu_sms_templates')} icon={Edit} />
//         </NavSubMenu>
//     );
// }

// function EmailSubMenu() {
//     const { t } = useTranslation('admin');

//     const [isExpanded, setIsExpanded] = useState(false);

//     return (
//         <NavSubMenu
//             label={t('menu_submenu_email')}
//             icon={Mail}
//             isExpanded={isExpanded}
//             onToggle={() => setIsExpanded((s) => !s)}
//         >
//             <NavLinkItem to={adminNotificationsEmailConfigRoute} label={t('menu_email_configuration')} icon={Edit} />
//             <NavLinkItem to={adminNotificationsEmailTemplatesRoute} label={t('menu_email_templates')} icon={Edit} />
//         </NavSubMenu>
//     );
// }

// function WhatsAppSubMenu() {
//     const { t } = useTranslation('admin');

//     const [isExpanded, setIsExpanded] = useState(false);

//     return (
//         <NavSubMenu
//             label={t('menu_submenu_whatsapp')}
//             icon={MessageCircle}
//             isExpanded={isExpanded}
//             onToggle={() => setIsExpanded((s) => !s)}
//         >
//             <NavLinkItem to={adminNotificationswhattsappConfigRoute} label={t('menu_whatsapp_configuration')} icon={Edit} />
//             <NavLinkItem to={adminNotificationswhattsappTemplatesRoute} label={t('menu_whatsapp_templates')} icon={Edit} />
//         </NavSubMenu>
//     );
// }

// type NavLinkItemProps = {
//     to: string;
//     label: string;
//     icon?: React.ComponentType<{ size?: number; className?: string }>;
//     className?: string;
//     end?: boolean;
// }

// function NavLinkItem({ to, label, icon: Icon, className, end = false }: NavLinkItemProps) {
//     return (
//         <NavLink end={end} to={to} className={({ isActive }) => clsx(styles.navItem, className, { [styles.active]: isActive })}>
//             {Icon && <Icon className={clsx("shrink-0")} size={18} />}
//             <span className={styles.navItemLabel}>{label}</span>
//         </NavLink>
//     );
// }

// function NavSeparator() {
//     return <Separator className={styles.navDivider} />;
// }

// type NavSectionProps = {
//     label: string;
//     children: React.ReactNode;
// }

// function NavSection({ label, children }: NavSectionProps) {
//     return (
//         <div className={styles.navSection}>
//             <div className={styles.navSectionLabel}>{label}</div>
//             {children}
//         </div>
//     );
// }

// type NavSubMenuProps = {
//     label: string;
//     icon?: React.ComponentType<{ size?: number; className?: string }>;
//     isExpanded: boolean;
//     onToggle: () => void;
//     children: React.ReactNode;
// }

// function NavSubMenu({ label, icon: Icon, isExpanded, onToggle, children }: NavSubMenuProps) {
//     return (
//         <div>
//             <div className={styles.navSubMenu} onClick={onToggle}>
//                 {Icon && <Icon className="shrink-0" size={18} />}
//                 <span className={styles.navItemLabel}>{label}</span>
//                 <ChevronDown className={clsx("ml-auto", { "rotate-180": isExpanded })} size={16} />
//             </div>
//             {isExpanded && <div className={styles.navSubItems}>{children}</div>}
//         </div>
//     );
// }



// function UserManagementSection() {
//     const { t } = useTranslation('admin');

//     return (
//         <NavSection label={t('menu_section_user_management')}>
//             <NavLinkItem to={adminUsersListRoute} label={t('menu_all_users')} icon={Users} />
//             <NavLinkItem to={adminDoctorsListRoute} label={t('menu_doctors')} icon={UserRoundCog} />
//             <NavLinkItem to={adminRolesListRoute} label={t('menu_roles')} icon={Shield} />
//         </NavSection>
//     );
// }