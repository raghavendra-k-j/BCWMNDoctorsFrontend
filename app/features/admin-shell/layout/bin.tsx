
// function NotificationSettingsSubMenu({
//     t,
//     sessionRole
// }: {
//     t: TFunction;
//     sessionRole: any;
// }) {
//     const [isExpanded, setIsExpanded] = useState(false);


//     const hasNotificationPermissions =
//         sessionRole.hasPermission(Permissions.EMAIL_CONFIG_VIEW) ||
//         sessionRole.hasPermission(Permissions.SMS_CONFIG_VIEW) ||
//         sessionRole.hasPermission(Permissions.WHATSAPP_CONFIG_VIEW);


//     if (!hasNotificationPermissions) return null;


//     return (
//         <NavSubMenu
//             label={t("menu_notification_settings")}
//             icon={Bell}
//             isExpanded={isExpanded}
//             onToggle={() => setIsExpanded((s) => !s)}
//         >
//             <NavLinkItem
//                 to={adminInventoryListRoute}
//                 label={t("menu_use_cases")}
//                 icon={FileText}
//             />
//             <SMSSubMenu t={t} sessionRole={sessionRole} />
//             <EmailSubMenu t={t} sessionRole={sessionRole} />
//             <WhatsAppSubMenu t={t} sessionRole={sessionRole} />
//         </NavSubMenu>
//     );
// }


// function SMSSubMenu({ t, sessionRole }: { t: TFunction; sessionRole: any }) {
//     const [isExpanded, setIsExpanded] = useState(false);


//     const hasSMSPermissions =
//         sessionRole.hasPermission(Permissions.SMS_CONFIG_VIEW) ||
//         sessionRole.hasPermission(Permissions.SMS_TEMPLATE_VIEW);


//     if (!hasSMSPermissions) return null;


//     return (
//         <NavSubMenu
//             label={t("menu_sms")}
//             icon={Smartphone}
//             isExpanded={isExpanded}
//             onToggle={() => setIsExpanded((s) => !s)}
//         >
//             {sessionRole.hasPermission(Permissions.SMS_CONFIG_VIEW) && (
//                 <NavLinkItem
//                     to={adminNotificationsmsConfigRoute}
//                     label={t("menu_sms_configuration")}
//                     icon={Smartphone}
//                 />
//             )}
//             {sessionRole.hasPermission(Permissions.SMS_TEMPLATE_VIEW) && (
//                 <NavLinkItem
//                     to={adminNotificationSmsTemplatesRoute}
//                     label={t("menu_sms_templates")}
//                     icon={FileText}
//                 />
//             )}
//         </NavSubMenu>
//     );
// }


// function EmailSubMenu({ t, sessionRole }: { t: TFunction; sessionRole: any }) {
//     const [isExpanded, setIsExpanded] = useState(false);


//     const hasEmailPermissions =
//         sessionRole.hasPermission(Permissions.EMAIL_CONFIG_VIEW) ||
//         sessionRole.hasPermission(Permissions.EMAIL_TEMPLATE_VIEW);


//     if (!hasEmailPermissions) return null;


//     return (
//         <NavSubMenu
//             label={t("menu_email")}
//             icon={Mail}
//             isExpanded={isExpanded}
//             onToggle={() => setIsExpanded((s) => !s)}
//         >
//             {sessionRole.hasPermission(Permissions.EMAIL_CONFIG_VIEW) && (
//                 <NavLinkItem
//                     to={adminNotificationsEmailConfigRoute}
//                     label={t("menu_email_configuration")}
//                     icon={Mail}
//                 />
//             )}
//             {sessionRole.hasPermission(Permissions.EMAIL_TEMPLATE_VIEW) && (
//                 <NavLinkItem
//                     to={adminNotificationsEmailTemplatesRoute}
//                     label={t("menu_email_templates")}
//                     icon={FileText}
//                 />
//             )}
//         </NavSubMenu>
//     );
// }


// function WhatsAppSubMenu({
//     t,
//     sessionRole
// }: {
//     t: TFunction;
//     sessionRole: any;
// }) {
//     const [isExpanded, setIsExpanded] = useState(false);


//     const hasWhatsAppPermissions =
//         sessionRole.hasPermission(Permissions.WHATSAPP_CONFIG_VIEW) ||
//         sessionRole.hasPermission(Permissions.WHATSAPP_TEMPLATE_VIEW);


//     if (!hasWhatsAppPermissions) return null;


//     return (
//         <NavSubMenu
//             label={t("menu_whatsapp")}
//             icon={MessageCircle}
//             isExpanded={isExpanded}
//             onToggle={() => setIsExpanded((s) => !s)}
//         >
//             {sessionRole.hasPermission(Permissions.WHATSAPP_CONFIG_VIEW) && (
//                 <NavLinkItem
//                     to={adminNotificationswhattsappConfigRoute}
//                     label={t("menu_whatsapp_configuration")}
//                     icon={MessageCircle}
//                 />
//             )}
//             {sessionRole.hasPermission(Permissions.WHATSAPP_TEMPLATE_VIEW) && (
//                 <NavLinkItem
//                     to={adminNotificationswhattsappTemplatesRoute}
//                     label={t("menu_whatsapp_templates")}
//                     icon={FileText}
//                 />
//             )}
//         </NavSubMenu>
//     );
// }