import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";

interface AccountSetupStatusBadgeProps {
    isCompleted: boolean | null | undefined;
    className?: string;
}

export function AccountSetupStatusBadge({
    isCompleted,
    className,
}: AccountSetupStatusBadgeProps) {
    const completed = !!isCompleted;

    return (
        <Badge
            variant="outline"
            className={cn(
                "border-none",
                completed
                    ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-600"
                    : "bg-neutral-100 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-500",
                className
            )}
        >
            {completed ? "Completed" : "Pending"}
        </Badge>
    );
}
