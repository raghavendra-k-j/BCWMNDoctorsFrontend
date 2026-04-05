import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { baseNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { ActionPopover } from "@/ui/components/popover";
import { cn } from "@/ui/utils/cn";
import { ChevronDown } from "lucide-react";
import { Observer } from "mobx-react-lite";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useSessionStore } from "../context";
import { ProfilePopoverContent } from "./profile-popover-content";

//#region Trigger Button
const UserProfileTrigger = forwardRef<HTMLButtonElement, { user: CurrentUser; isDarkBg: boolean; ariaLabel: string } & ButtonHTMLAttributes<HTMLButtonElement>>(({ user, isDarkBg, ariaLabel, ...props }, ref) => {
    return (
        <button
            ref={ref}
            type="button"
            {...props}
            className={cn("cursor-pointer flex flex-row items-center gap-2 rounded-sm px-2 py-2 max-w-[200px]", props.className)}
            aria-label={ariaLabel}
        >
            <Avatar
                id={user.idString}
                name={user.isStaff ? (user as CurrentStaffUser).firstName : user.fullName}
                imageUrl={user.profileUrl ? serverFileUrl(user.profileUrl) : null}
                sizeClass="size-8"
                textSizeClass="text-base"
                className="cursor-pointer shrink-0 shadow-sm"
            />
            <div className={cn("hidden lg:flex flex-col items-start min-w-0 text-start", isDarkBg ? "text-white" : "text-default")}>
                <div className={cn("font-semibold text-sm truncate w-full", isDarkBg ? "text-white" : "text-default")}>{user.fullNameWithSalutation}</div>
                <div className={cn("text-xs truncate w-full", isDarkBg ? "text-white/70" : "text-secondary")}>{user.isPatient ? formatHashedId(user.idString) : user.identifier}</div>
            </div>
            <ChevronDown className={cn("size-4 hidden lg:block", isDarkBg ? "text-white/70" : "text-secondary")} />
        </button>
    );
});
UserProfileTrigger.displayName = "UserProfileTrigger";
//#endregion


//#region App User Profile Avatar
function AppbarUserProfileAvatar({ isDarkBg = false }: { isDarkBg?: boolean }) {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();
    const { t } = useTranslation(baseNamespace);
    const user = sessionStore.currentUser;

    const handleLogout = () => {
        sessionStore.logout();
        navigate(getUserHomeRoute(user.userType));
    };

    const roleName = user.isStaff ? sessionStore.adminUser.sessionRole.name : undefined;

    return (
        <Observer>
            {() => (<ActionPopover
                trigger={<UserProfileTrigger user={sessionStore.currentUser} isDarkBg={isDarkBg} ariaLabel={t('profile.aria.menu')} />}
                side="bottom"
                contentClassName="p-0"
            >
                <ProfilePopoverContent
                    user={sessionStore.currentUser}
                    roleName={roleName}
                    onLogout={handleLogout}
                />
            </ActionPopover>)}
        </Observer>
    );
}
//#endregion


//#region App Bar User Profile
export function AppBarUserProfile({ isDarkBg = false }: { isDarkBg?: boolean }) {
    const sessionStore = useSessionStore();
    const { t } = useTranslation(baseNamespace);

    if (!sessionStore.isLoggedIn) {
        return <Button>{t('actions.login')}</Button>;
    }
    return <Observer>{() => <AppbarUserProfileAvatar isDarkBg={isDarkBg} />}</Observer>;
}
//#endregion
