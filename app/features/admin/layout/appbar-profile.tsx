/**
 * Admin User Profile - Profile trigger and dropdown menu
 */

import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import type { StaffRoleType } from "@/domain/common/models/staff-role-type";
import { useSessionStore } from "@/features/session/context";
import { useOptionalInAppMeetingStore } from "@/features/meeting/in-app";
import { CallPhase } from "@/features/meeting/models";
import { useConfirmDialog } from "@/ui/components/alert-dialog/use-confirm-dialog";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { changePasswordRoute } from "@/features/shared/routes/auth-routes";
import { baseNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { ActionPopover } from "@/ui/components/popover";
import { cn } from "@/ui/utils/cn";
import { Briefcase, ChevronDown, KeyRound, LogOut, type LucideIcon, ShieldUser, Stethoscope } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import "./styles.css";


/** Get the appropriate icon for the user's role type */
function getRoleIcon(isSuperAdmin: boolean, roleType: StaffRoleType): LucideIcon {
    if (isSuperAdmin) return ShieldUser;
    if (roleType.isDoctor) return Stethoscope;
    return Briefcase;
}


/** Trigger button showing avatar and name */
const ProfileTrigger = forwardRef<HTMLButtonElement, {
    user: CurrentStaffUser;
    ariaLabel: string;
    roleName: string;
    isSuperAdmin: boolean;
    roleType: StaffRoleType;
} & ButtonHTMLAttributes<HTMLButtonElement>>(
    ({ user, ariaLabel, roleName, isSuperAdmin, roleType, ...props }, ref) => {
        const RoleIcon = getRoleIcon(isSuperAdmin, roleType);
        return (
            <button
                ref={ref}
                type="button"
                {...props}
                className={cn(
                    "cursor-pointer flex flex-row items-center",
                    "gap-[var(--profile-trigger-gap)]",
                    "px-[var(--profile-trigger-padding-x)]",
                    "py-[var(--profile-trigger-padding-y)]",
                    "max-w-[var(--profile-trigger-max-width)]",
                    "text-[color:var(--text-white-secondary)]",
                    "hover:text-[color:var(--text-white-primary)]",
                    "hover:bg-[var(--profile-popover-menu-hover-bg)]",
                    "transition-colors duration-[var(--transition-duration)]"
                )}
                aria-label={ariaLabel}
            >
                <Avatar
                    id={user.idString}
                    name={user.firstName}
                    imageUrl={user.profileUrl ? serverFileUrl(user.profileUrl) : null}
                    sizeClass="size-[var(--profile-trigger-avatar-size)]"
                    textSizeClass="text-sm"
                    className="cursor-pointer shrink-0 shadow-sm rounded-none"
                />
                <div className="hidden lg:flex flex-col items-start min-w-0 text-start">
                    <div className="font-medium text-[length:var(--profile-trigger-text-primary)] truncate w-full text-[color:var(--text-white-primary)]">{user.fullNameWithSalutation}</div>
                    <div className="flex items-center gap-1 text-[length:var(--profile-trigger-text-secondary)] text-[color:var(--text-white-tertiary)] font-semibold">
                        <RoleIcon className="size-3 shrink-0" />
                        <span className="truncate">{roleName}</span>
                    </div>
                </div>
                <ChevronDown className="size-[var(--profile-trigger-icon-size)] hidden lg:block text-[color:var(--text-white-tertiary)]" />
            </button>
        );
    }
);
ProfileTrigger.displayName = "ProfileTrigger";


/** Detail row for email/phone */
function DetailItem({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn(
            "px-[var(--profile-popover-item-padding-x)]",
            "py-[var(--profile-popover-item-padding-y)]",
            "text-[length:var(--profile-popover-role-size)]",
            "text-[color:var(--text-white-secondary)] truncate",
            "border-b border-[color:var(--profile-popover-divider)]",
            className
        )}>
            {children}
        </div>
    );
}


/** Menu action button */
function MenuItem({
    icon: Icon,
    label,
    onClick,
    variant = "default",
    bold = false
}: {
    icon: LucideIcon;
    label: string;
    onClick?: () => void;
    variant?: "default" | "danger";
    bold?: boolean;
}) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "flex items-center w-full",
                "gap-[var(--profile-popover-menu-gap)]",
                "px-[var(--profile-popover-menu-padding-x)]",
                "py-[var(--profile-popover-menu-padding-y)]",
                "text-[length:var(--profile-popover-role-size)]",
                "transition-colors cursor-pointer",
                bold && "font-bold",
                variant === "danger" ? [
                    "text-[color:var(--text-error)]",
                    "hover:text-[color:var(--text-error-hover)]",
                    "hover:bg-[var(--profile-popover-menu-hover-bg)]"
                ] : [
                    "text-[color:var(--text-white-secondary)]",
                    "hover:text-[color:var(--text-white-primary)]",
                    "hover:bg-[var(--profile-popover-menu-hover-bg)]"
                ]
            )}
        >
            <Icon className="size-[var(--profile-popover-menu-icon-size)]" />
            <span>{label}</span>
        </button>
    );
}


/** Popover content with user details and actions */
function ProfilePopoverContent({
    user,
    roleName,
    onLogout,
    onChangePassword,
    logoutLabel,
    isSuperAdmin,
    roleType
}: {
    user: any;
    roleName?: string;
    onLogout: () => void;
    onChangePassword: () => void;
    logoutLabel: string;
    isSuperAdmin: boolean;
    roleType: StaffRoleType;
}) {
    const RoleIcon = getRoleIcon(isSuperAdmin, roleType);
    return (
        <div className="min-w-(--profile-popover-min-width) w-full max-w-[300px] bg-(--sidebar-bg) text-(--text-white-primary)">
            {/* Header */}
            <div className="flex flex-col items-center p-(--profile-popover-header-padding)">
                <Avatar
                    id={user.idString}
                    name={user.firstName}
                    imageUrl={user.profileUrl ? serverFileUrl(user.profileUrl) : null}
                    sizeClass="size-[var(--profile-popover-avatar-size)]"
                    textSizeClass="text-[length:var(--profile-popover-name-size)]"
                    className="shrink-0 rounded-none"
                />
                <div className="mt-2 font-semibold text-[length:var(--profile-popover-name-size)] text-center truncate w-full">
                    {user.fullNameWithSalutation}
                </div>
                {roleName && (
                    <div className={cn(
                        "flex items-center gap-1.5",
                        "mt-[var(--profile-popover-role-margin-top)]",
                        "text-[length:var(--profile-popover-role-size)]",
                        "text-white bg-[var(--profile-popover-role-bg)]",
                        "px-[var(--profile-popover-role-padding-x)]",
                        "py-[var(--profile-popover-role-padding-y)]",
                        "font-bold"
                    )}>
                        <RoleIcon className="size-3.5" />
                        <span>{roleName}</span>
                    </div>
                )}
            </div>

            {/* Contact Details */}
            <div className="border-t border-[color:var(--profile-popover-divider)]">
                {user.email && <DetailItem>{user.email}</DetailItem>}
                {user.phone && <DetailItem>{user.phone}</DetailItem>}
            </div>

            {/* Actions */}
            <div className="py-[var(--profile-popover-menu-padding-container)]">
                <MenuItem icon={KeyRound} label="Change Password" onClick={onChangePassword} />
                <MenuItem icon={LogOut} label={logoutLabel} onClick={onLogout} variant="danger" bold />
            </div>
        </div>
    );
}


/** Profile dropdown in the app bar */
export function AdminUserProfile() {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();
    const { t } = useTranslation(baseNamespace);
    const adminUser = sessionStore.adminUser;
    const { confirm, ConfirmDialogComponent } = useConfirmDialog();
    const inAppStore = useOptionalInAppMeetingStore();

    const handleLogout = async () => {
        // Check if user is actually in the active call room (not just pre-call/post-call)
        const isInActiveCall = inAppStore?.callPhase === CallPhase.CALL_ROOM;

        if (isInActiveCall) {
            // Show confirmation dialog
            const confirmed = await confirm({
                title: t('logoutWarning.title'),
                description: t('logoutWarning.description'),
                confirmLabel: t('logoutWarning.confirmLabel'),
                cancelLabel: t('logoutWarning.cancelLabel'),
                variant: "destructive"
            });

            if (!confirmed) {
                return; // User cancelled
            }

            // Properly leave the active call (releases media tracks)
            await inAppStore?.leaveActiveCall();

            // Then close the meeting window
            inAppStore?.close();
        }

        // Proceed with logout
        const homeRoute = getUserHomeRoute(adminUser.userType);
        sessionStore.logout();
        navigate(homeRoute);
    };

    const handleChangePassword = () => {
        navigate(changePasswordRoute);
    };

    const sessionRole = adminUser.sessionRole;
    const roleName = sessionRole.name;
    const isSuperAdmin = sessionRole.isSuperAdmin;
    const roleType = sessionRole.type;

    return (
        <>
            <ActionPopover
                trigger={
                    <ProfileTrigger
                        user={adminUser}
                        ariaLabel={t('profile.aria.menu')}
                        roleName={roleName}
                        isSuperAdmin={isSuperAdmin}
                        roleType={roleType}
                    />
                }
                side="bottom"
                align="end"
                contentClassName="p-0 rounded-none shadow-lg"
                contentStyle={{ border: 'none' }}
            >
                <ProfilePopoverContent
                    user={adminUser}
                    roleName={roleName}
                    isSuperAdmin={isSuperAdmin}
                    roleType={roleType}
                    onLogout={handleLogout}
                    onChangePassword={handleChangePassword}
                    logoutLabel={t('actions.logout')}
                />
            </ActionPopover>
            <ConfirmDialogComponent />
        </>
    );
}