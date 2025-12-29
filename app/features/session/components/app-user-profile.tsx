import { getPatientHomePath } from "@/features/patient/utils/nav-utils";
import { getAdminHomePath } from "@/features/shared/utils/auth-nav-util";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { ActionPopover } from "@/ui/components/popover";
import { cn } from "@/ui/utils/cn";
import { ChevronDown } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { useNavigate } from "react-router";
import { useSessionStore } from "../context";
import { ProfilePopoverContent } from "./profile-popover-content";

const UserProfileTrigger = forwardRef<HTMLButtonElement, { user: any; isDarkBg: boolean } & ButtonHTMLAttributes<HTMLButtonElement>>(({ user, isDarkBg, ...props }, ref) => {
    return (
        <button
            ref={ref}
            type="button"
            {...props}
            className={cn("cursor-pointer flex flex-row items-center gap-2 rounded-sm px-2 py-2 max-w-[200px]", props.className)}
            aria-label="User profile menu"
        > 
            <Avatar
                id={user.idString}
                name={user.fullName}
                imageUrl={user.profileUrl ? serverFileUrl(user.profileUrl) : null}
                sizeClass="size-8"
                textSizeClass="text-base"
                className="cursor-pointer shrink-0 rounded-full lg:rounded-lg shadow-sm"
            /> 
            <div className={cn("hidden lg:flex flex-col items-start min-w-0 text-start", isDarkBg ? "text-white" : "text-gray-800")}>
                <div className={cn("font-semibold text-sm truncate w-full", isDarkBg ? "text-white" : "text-gray-800")}>{user.fullName}</div>
                <div className={cn("text-xs truncate w-full", isDarkBg ? "text-white" : "text-gray-600")}>{user.identifier}</div>
            </div>
            <ChevronDown className={cn("size-4 hidden lg:block", isDarkBg ? "text-white" : "text-gray-600")} />
        </button>
    );
});
UserProfileTrigger.displayName = "UserProfileTrigger";

function AppbarUserProfileAvatar({ isDarkBg = false }: { isDarkBg?: boolean }) {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();
    const user = sessionStore.currentUser;

    const handleLogout = () => {
        const isAdmin = user.isStaff;
        sessionStore.logout();
        if (isAdmin) {
            navigate(getAdminHomePath());
        } else {
            navigate(getPatientHomePath());
        }
    };

    const roleName = user.isStaff ? sessionStore.adminUser.sessionRole.name : undefined;

    return (
        <ActionPopover
            trigger={<UserProfileTrigger user={user} isDarkBg={isDarkBg} />}
            side="bottom"
            contentClassName="p-0"
        >
            <ProfilePopoverContent
                user={user}
                roleName={roleName}
                onLogout={handleLogout}
            />
        </ActionPopover>
    );
}

export function AppBarUserProfile({ isDarkBg = false }: { isDarkBg?: boolean }) {
    const sessionStore = useSessionStore();
    if (!sessionStore.isLoggedIn) {
        return <Button>Login</Button>;
    }
    return <AppbarUserProfileAvatar isDarkBg={isDarkBg} />;
}
