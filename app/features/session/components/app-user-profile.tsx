import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover";
import { getAdminHomePath, navigateToAdminHome } from "@/features/shared/utils/auth-nav-util";
import { ChevronDown, LogOut } from "lucide-react";
import { useNavigate } from "react-router";
import { useSessionStore } from "../context";
import { getPatientHomePath } from "@/features/patient/utils/nav-utils";

function AppbarUserProfileAvatar() {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();
    const user = sessionStore.currentUser;

    const handleLogout = () => {
        const isAdmin = user.isAdmin;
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
            <ActionPopover
                trigger={
                    <button
                        className="cursor-pointer flex flex-row items-center gap-2 rounded-sm px-2 py-1 max-w-[200px]"
                        aria-label="User profile menu"
                        aria-haspopup="true"
                        aria-expanded="false"
                    >
                        <Avatar
                            id={user.idString}
                            name={user.fullName}
                            imageUrl={user.profileUrl}
                            sizeClass="size-9"
                            textSizeClass="text-base"
                            className="cursor-pointer shrink-0 rounded-full lg:rounded-lg shadow-sm"
                        />
                        <div className="hidden lg:flex flex-col items-start min-w-0 text-start">
                            <div className="font-semibold text-sm text-strong truncate w-full">{user.fullName}</div>
                            <div className="text-xs text-secondary truncate w-full">{user.identifier}</div>
                        </div>
                        <ChevronDown className="size-4 text-secondary hidden lg:block" />
                    </button>
                }
                side="bottom"
                contentClassName="w-72 p-0"
            >
                <div className="px-3 py-3 border-b border-secondary">
                    <div className="flex items-center gap-3">
                        <Avatar
                            id={user.idString}
                            name={user.fullName}
                            imageUrl={user.profileUrl}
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

                {user.userType.isAdmin && (<div className="px-3 py-2 border-b border-secondary">
                    <div className="text-sm text-text-secondary font-medium flex items-center justify-between">
                        Role:
                        <span className="bg-primary text-on-primary px-2 py-0.5 rounded-full text-sm font-semibold">
                            {sessionStore.adminUser.role.name}
                        </span>
                    </div>
                </div>)}


                <div className="p-1">
                    <ActionPopoverItem
                        label="Logout"
                        icon={LogOut}
                        onClick={handleLogout}
                        variant="destructive"
                    />
                </div>
            </ActionPopover>
        </div>
    );
}

export function AppBarUserProfile() {
    const sessionStore = useSessionStore();
    if (!sessionStore.isLoggedIn) {
        return <Button>Login</Button>;
    }
    return <AppbarUserProfileAvatar />;
}