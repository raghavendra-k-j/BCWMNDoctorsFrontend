import { getPatientHomePath } from "@/features/patient/utils/nav-utils";
import { getAdminHomePath } from "@/features/shared/utils/auth-nav-util";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover";
import { cn } from "@/ui/utils/cn";
import { ChevronDown, LogOut } from "lucide-react";
import { useNavigate } from "react-router";
import { useSessionStore } from "../context";
import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { serverFileUrl } from "@/infra/api/server-file";

// import Page from "@/features/lock/page";
// import { Lock, Unlock } from "lucide-react";

// import Page from "@/features/lock/page";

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

function UserProfilePopoverContent({ user, onLogout }: { user: CurrentUser; onLogout: () => void }) {
    const sessionStore = useSessionStore();
    return (
        <>
            <div className="px-3 py-3 border-b border-secondary">
                <div className="flex items-center gap-3">
                    <Avatar
                        id={user.idString}
                        name={user.fullName}
                        imageUrl={user.profileUrl ? serverFileUrl(user.profileUrl) : null}
                        sizeClass="w-8 h-8"
                        textSizeClass="text-base"
                    />
                    <div className="flex-1 min-w-0">
                        <div className="font-semibold text-sm text-strong truncate">
                            {user.fullName}
                        </div>
                        <div className="text-sm text-secondary truncate">
                            {user.identifier}
                        </div>
                    </div>
                </div>
            </div>

            {user.userType.isStaff && (
                <div className="px-3 py-2 border-b border-secondary">
                    <div className="text-sm text-text-secondary font-medium flex items-center justify-between">
                        Role:
                        <span className="bg-primary text-on-primary px-2 py-0.5 rounded-full text-sm font-semibold">
                            {sessionStore.adminUser.sessionRole.name}
                        </span>
                    </div>
                </div>
            )}

            <div className="p-1">
                <ActionPopoverItem
                    label="Logout"
                    icon={LogOut}
                    onClick={onLogout}
                    variant="destructive"
                />
            </div>
        </>
    );
}

function AppbarUserProfileAvatar({ isDarkBg = false }: { isDarkBg?: boolean }) {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();
    const user = sessionStore.currentUser;

    const handleLogout = () => {
        const isAdmin = user.isStaff;
        sessionStore.logout();
        if (isAdmin) {
            navigate(getAdminHomePath());
            return;
        }
        else {
            navigate(getPatientHomePath());
        }
    }

    return (
        <div>
            {/* <Page /> */}

            <ActionPopover
                trigger={<UserProfileTrigger user={user} isDarkBg={isDarkBg} />}
                side="bottom"
                contentClassName="w-72 p-0"
            >
                <UserProfilePopoverContent user={user} onLogout={handleLogout} />
            </ActionPopover>
        </div>
    );
}

export function AppBarUserProfile({ isDarkBg = false }: { isDarkBg?: boolean }) {
    const sessionStore = useSessionStore();
    if (!sessionStore.isLoggedIn) {
        return <Button>Login</Button>;
    }
    return <AppbarUserProfileAvatar isDarkBg={isDarkBg} />;
}


