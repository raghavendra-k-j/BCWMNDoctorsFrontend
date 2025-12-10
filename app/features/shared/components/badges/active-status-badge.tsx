import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import { cva } from "class-variance-authority";

const activeStatusBadgeVariants = cva("", {
    variants: {
        status: {
            active: "",
            inactive: "",
        },
        variant: {
            filled: "",
            outlined: "",
            secondary: "",
        },
    },
    compoundVariants: [
        // Filled variants
        {
            status: "active",
            variant: "filled",
            class: "bg-success text-on-success border-transparent",
        },
        {
            status: "inactive",
            variant: "filled",
            class: "bg-amber-500 text-white border-transparent",
        },
        // Outlined variants
        {
            status: "active",
            variant: "outlined",
            class: "border-success text-success bg-transparent hover:bg-success/10",
        },
        {
            status: "inactive",
            variant: "outlined",
            class: "border-amber-500 text-amber-600 bg-transparent hover:bg-amber-50",
        },
        // Secondary variants
        {
            status: "active",
            variant: "secondary",
            class: "bg-green-50 text-green-600 border-transparent",
        },
        {
            status: "inactive",
            variant: "secondary",
            class: "bg-amber-50 text-amber-600 border-transparent",
        },
    ],
    defaultVariants: {
        variant: "outlined",
    },
});

interface ActiveStatusBadgeProps {
    isActive: boolean | null | undefined;
    className?: string;
    asChild?: boolean;
    variant?: "filled" | "outlined" | "secondary";
}

export function ActiveStatusBadge({
    isActive,
    className,
    asChild,
    variant = "outlined",
    ...props
}: ActiveStatusBadgeProps) {
    const label = isActive ? "Active" : "Inactive";
    const status = isActive ? "active" : "inactive";

    return (
        <Badge
            variant="outline"
            className={cn(
                activeStatusBadgeVariants({ status, variant }),
                className
            )}
            asChild={asChild}
            {...props}
        >
            {label}
        </Badge>
    );
}