import { AdminUserStatus } from "@/domain/common/models/admin-user-status";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";

interface UserStatusBadgeProps {
    status: AdminUserStatus;
    className?: string;
    asChild?: boolean;
}

export function UserStatusBadge({
    status,
    className,
    asChild,
    ...props
}: UserStatusBadgeProps) {
    const variant = status.isActive ? "success" : "warning";
    return (
        <Badge
            variant={variant}
            className={cn("", className)}
            asChild={asChild}
            {...props}
        >
            {status.label}
        </Badge>
    );
}
