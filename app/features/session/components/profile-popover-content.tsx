import type { CurrentUser } from "@/domain/common/models/current-user";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { LogOut } from "lucide-react";

type ProfilePopoverContentProps = {
    user: CurrentUser;
    roleName?: string;
    onLogout: () => void;
    actionButton?: React.ReactNode;
};

/**
 * Shared profile popover content used in both site and app user profiles
 */
export function ProfilePopoverContent({
    user,
    roleName,
    onLogout,
    actionButton,
}: ProfilePopoverContentProps) {
    return (
        <div className="min-w-[260px]">
            {/* Avatar and Info Section */}
            <div className="flex flex-col items-center py-4 px-4">
                <Avatar
                    id={user.idString}
                    name={user.fullName}
                    imageUrl={user.profileUrl ? serverFileUrl(user.profileUrl) : null}
                    sizeClass="w-16 h-16"
                    textSizeClass="text-xl"
                    className="ring-2 ring-primary-100"
                />
                
                {/* Name */}
                <h3 className="mt-3 text-base font-semibold text-default text-center">
                    {user.fullName}
                </h3>
                
                {/* Email */}
                <p className="text-sm text-muted truncate max-w-full">
                    {user.identifier}
                </p>
                
                {/* Role Badge for Staff */}
                {user.isStaff && roleName && (
                    <span className="mt-2 inline-flex items-center bg-primary-100 text-primary-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                        {roleName}
                    </span>
                )}
                
                {/* Patient Badge */}
                {user.isPatient && (
                    <span className="mt-2 inline-flex items-center bg-teal-100 text-teal-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
                        Patient
                    </span>
                )}
            </div>

            {/* Action Button (optional) */}
            {actionButton && (
                <div className="px-3 pb-2">
                    {actionButton}
                </div>
            )}

            {/* Logout Section */}
            <div className="px-3 py-2 border-t border-neutral-100">
                <button
                    onClick={onLogout}
                    className="flex items-center justify-center gap-2 w-full px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                >
                    <LogOut size={16} />
                    Logout
                </button>
            </div>
        </div>
    );
}
