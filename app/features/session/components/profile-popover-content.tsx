import { formatPhoneSafe } from "@/core/utils/phone-fmt";
import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { baseNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { changePasswordRoute } from "@/features/shared/routes/auth-routes";
import { KeyRound, LayoutDashboard, LogOut, User, type LucideIcon } from "lucide-react";
import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { ActionPopoverContext } from "@/ui/components/popover";

//#region Props
type ProfilePopoverContentProps = {
    user: CurrentUser;
    roleName?: string;
    onLogout: () => void;
    disableActions?: boolean;
};
//#endregion


//#region Detail Row
/**
 * Compact detail row for displaying user information.
 * Uses left alignment for better readability.
 * Uses project text tokens: text-tertiary for labels, text-default for values.
 */
function DetailRow({ 
    label, 
    value, 
    className,
    hasDivider = false
}: { 
    label: string; 
    value: string; 
    className?: string;
    hasDivider?: boolean;
}) {
    return (
        <div className={cn(
            "flex flex-col px-4 py-2 hover:bg-neutral-50/50 transition-colors",
            hasDivider && "border-b border-neutral-100",
            className
        )}>
            <span className="text-[10px] uppercase tracking-wider text-tertiary font-medium mb-0.5">{label}</span>
            <span className="text-sm text-default font-bold truncate">{value}</span>
        </div>
    );
}
//#endregion


//#region Menu Item
/**
 * Compact menu item button for actions like Dashboard, Profile, Logout.
 */
function MenuItem({
    icon: Icon,
    label,
    onClick,
    onClose,
    variant = "default",
}: {
    icon: LucideIcon;
    label: string;
    onClick?: () => void;
    onClose?: () => void;
    variant?: "default" | "danger";
}) {
    return (
        <button
            onClick={() => { onClick?.(); onClose?.(); }}
            className={cn(
                "flex items-center w-full gap-2 px-4 py-2.5 text-sm transition-colors cursor-pointer",
                variant === "danger"
                    ? "text-destructive hover:bg-red-50"
                    : "text-default hover:bg-neutral-50"
            )}
        >
            <Icon className="size-4" />
            <span>{label}</span>
        </button>
    );
}
//#endregion


//#region Navigation Menu Item
/**
 * Menu item that navigates to a route using Link component.
 */
function NavigationMenuItem({
    icon: Icon,
    label,
    to,
    onClose,
}: {
    icon: LucideIcon;
    label: string;
    to: string;
    onClose?: () => void;
}) {
    return (
        <Link
            to={to}
            onClick={onClose}
            className="flex items-center w-full gap-2 px-4 py-2.5 text-sm text-default hover:bg-neutral-50 transition-colors cursor-pointer"
        >
            <Icon className="size-4" />
            <span>{label}</span>
        </Link>
    );
}
//#endregion


//#region Profile Popover Content
/**
 * Shared profile popover content used in site user profiles.
 * Compact design with user info, details, and action menu.
 * 
 * @param disableActions - When true, hides navigation action buttons (useful during account setup)
 */
export function ProfilePopoverContent({
    user,
    roleName,
    onLogout,
    disableActions = false,
}: ProfilePopoverContentProps) {
    const { t } = useTranslation(baseNamespace);
    const popoverCtx = useContext(ActionPopoverContext);
    const close = popoverCtx?.close;
    
    // Determine labels based on user type
    const userRoleLabel = user.isStaff 
        ? (roleName || t('labels.staff'))
        : t('labels.patient');

    const idLabel = user.isStaff
        ? t('labels.staffId')
        : t('labels.patientId');

    // Determine home route based on user type
    const homeRoute = getUserHomeRoute(user.userType);
    
    return (
        <div className="min-w-[280px] w-full max-w-[300px] bg-surface">
            {/* Header - Avatar, Name, Role */}
            <div className="flex flex-col items-center py-5 px-4 border-b border-neutral-100 bg-neutral-50/30">
                <Avatar
                    id={user.idString}
                    name={user.isStaff ? (user as CurrentStaffUser).firstName : user.fullName}
                    imageUrl={user.profileUrl ? serverFileUrl(user.profileUrl) : null}
                    sizeClass="w-14 h-14"
                    textSizeClass="text-lg"
                    className="ring-2 ring-white shadow-sm"
                />
                
                {/* Name */}
                <h3 className="mt-2 text-sm font-semibold text-default text-center leading-tight truncate max-w-full">
                    {user.fullNameWithSalutation}
                </h3>
                
                {/* Role Badge - Primary background */}
                <span className="mt-2 inline-flex items-center bg-primary-600 text-on-primary px-2.5 py-0.5 rounded text-xs font-medium shadow-sm">
                    {userRoleLabel}
                </span>
            </div>

            {/* User Details Section - Stacked with Dividers */}
            <div className="border-b border-neutral-100">
                {/* User ID (Staff/Patient ID) with hash */}
                <DetailRow 
                    label={idLabel} 
                    value={formatHashedId(user.idString)} 
                    hasDivider
                />
                
                {/* Email */}
                {user.email && (
                    <DetailRow 
                        label={t('labels.email')} 
                        value={user.email} 
                        hasDivider={!!user.phone} // Add divider only if phone exists
                    />
                )}
                
                {/* Phone */}
                {user.phone && (
                    <DetailRow 
                        label={t('labels.phone')} 
                        value={formatPhoneSafe(user.phone) || user.phone} 
                    />
                )}
            </div>

            {/* Menu Actions */}
            <div className="py-1">
                {/* Dashboard/Profile Action (can be disabled) */}
                {!disableActions && (
                    <NavigationMenuItem
                        icon={user.isStaff ? LayoutDashboard : User}
                        label={user.isStaff ? t('profile.actions.dashboard') : t('profile.actions.myProfile')}
                        to={homeRoute}
                        onClose={close}
                    />
                )}

                {/* Change Password - Patients only */}
                {!disableActions && user.isPatient && (
                    <NavigationMenuItem
                        icon={KeyRound}
                        label="Change Password"
                        to={changePasswordRoute}
                        onClose={close}
                    />
                )}

                {/* Logout */}
                <MenuItem
                    icon={LogOut}
                    label={t('actions.logout')}
                    onClick={onLogout}
                    onClose={close}
                    variant="danger"
                />
            </div>
        </div>
    );
}
//#endregion
