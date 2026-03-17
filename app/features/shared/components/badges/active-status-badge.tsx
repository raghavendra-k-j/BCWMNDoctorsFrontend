import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";

interface ActiveStatusBadgeProps {
    isActive: boolean | null | undefined;
    className?: string;
}

export function ActiveStatusBadge({
    isActive,
    className,
}: ActiveStatusBadgeProps) {
    const active = !!isActive;

    return (
        <Badge
            variant="outline"
            className={cn(
                "border-none",
                active
                    ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-600"
                    : "bg-amber-50 text-amber-600 hover:bg-amber-50 hover:text-amber-600",
                className
            )}
        >
            {active ? "Active" : "Inactive"}
        </Badge>
    );
}