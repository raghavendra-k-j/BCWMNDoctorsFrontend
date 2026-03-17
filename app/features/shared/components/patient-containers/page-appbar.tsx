import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { type LucideIcon } from "lucide-react";

/** Base container for patient page app bar with bg, border, and padding. */
export function PatientPageBaseAppBar({ className, children }: {
    className?: string;
    children?: React.ReactNode;
}) {
    return (
        <div className={cn(
            "flex flex-row items-center bg-surface px-4 py-2 border-b border-default min-h-[48px]",
            className
        )}>
            {children}
        </div>
    );
}

/** Ghost-style icon button for app bar actions with optional tooltip. */
export function PatientAppBarButton({
    icon: Icon,
    onClick,
    tooltip,
    ariaLabel,
    className
}: {
    icon: LucideIcon;
    onClick?: () => void;
    tooltip?: string;
    ariaLabel?: string;
    className?: string;
}) {
    const button = (
        <button
            type="button"
            onClick={onClick}
            aria-label={ariaLabel ?? tooltip}
            className={cn(
                "flex items-center justify-center size-9 rounded-lg",
                "text-default hover:text-default cursor-pointer",
                "hover:bg-neutral-100 active:bg-neutral-200",
                "transition-colors duration-150",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                className
            )}
        >
            <Icon className="size-5" />
        </button>
    );

    if (tooltip) {
        return <TooltipView trigger={button} content={tooltip} />;
    }

    return button;
}

/** Title component with h1 styling for app bar. */
export function PatientAppBarTitle({ children, className }: {
    children?: React.ReactNode;
    className?: string;
}) {
    return (
        <h1 className={cn("text-base font-semibold text-default", className)}>
            {children}
        </h1>
    );
}

/** Leading section container (back button + title) with gap-4 spacing. */
export function PatientAppBarLeading({ children, className }: {
    children?: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("flex flex-1 items-center gap-4", className)}>
            {children}
        </div>
    );
}

/** Trailing section container for action buttons. */
export function PatientAppBarTrailing({ children, className }: {
    children?: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("flex items-center gap-2", className)}>
            {children}
        </div>
    );
}

/** Complete patient page app bar with leading, trailing, and children slots. */
export function PatientPageAppBar({ leading, trailing, children, className }: {
    leading?: React.ReactNode;
    trailing?: React.ReactNode;
    children?: React.ReactNode;
    className?: string;
}) {
    return (
        <PatientPageBaseAppBar className={className}>
            {leading}
            {children}
            {trailing}
        </PatientPageBaseAppBar>
    );
}