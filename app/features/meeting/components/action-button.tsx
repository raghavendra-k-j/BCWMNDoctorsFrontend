import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import { BadgeAlert, Loader } from "lucide-react";
import React from "react";

//#region Action Button Variants
export const meetingActionButtonVariants = cva(
    "flex outline-none items-center justify-center rounded-full transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] cursor-pointer border focus:ring-2 hover:shadow-[0_0_15px_rgba(255,255,255,0.15)]",
    {
        variants: {
            variant: {
                "default": "bg-[var(--meeting-action-btn-bg)] text-[var(--meeting-action-btn-text)] border-[var(--meeting-action-btn-border)] hover:bg-[var(--meeting-action-btn-bg-hover)] focus:ring-[var(--meeting-action-btn-focus-ring-color)]",
                "default-active": "bg-[var(--meeting-action-btn-active-bg)] text-[var(--meeting-action-btn-active-text)] border-[var(--meeting-action-btn-active-border)] hover:bg-[var(--meeting-action-btn-active-bg-hover)] focus:ring-[var(--meeting-action-btn-focus-ring-color)]",
                "destructive-soft": "bg-[var(--meeting-action-btn-destructive-soft-bg)] text-[var(--meeting-action-btn-destructive-soft-text)] border-[var(--meeting-action-btn-destructive-soft-border)] hover:bg-[var(--meeting-action-btn-destructive-soft-bg-hover)] focus:ring-[var(--meeting-action-btn-destructive-bg)]",
                "destructive": "bg-[var(--meeting-action-btn-destructive-bg)] text-[var(--meeting-action-btn-destructive-text)] border-[var(--meeting-action-btn-destructive-border)] hover:bg-[var(--meeting-action-btn-destructive-bg-hover)] focus:ring-[var(--meeting-action-btn-destructive-bg)]"
            },
            size: {
                "default": "size-10 @sm:size-12",
                "sm": "size-10",
                "lg": "size-14",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        }
    }
);
//#endregion

//#region Action Button Props
type MeetingActionButtonProps = {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick?: (e: React.MouseEvent) => void;
    className?: string;
    isLoading?: boolean;
} & VariantProps<typeof meetingActionButtonVariants>;
//#endregion

//#region Meeting Action Button Base
const ICON_SIZE_MAP = {
    sm: "size-4",
    default: "size-5",
    lg: "size-6",
};

export const MeetingActionButton = React.forwardRef<HTMLButtonElement, MeetingActionButtonProps>(
    ({ icon: Icon, label, onClick, variant, size, className, isLoading, ...props }, ref) => {
        const iconSize = ICON_SIZE_MAP[size ?? "default"];
        return (
            <button
                ref={ref}
                type="button"
                onClick={onClick}
                aria-label={label}
                className={cn(meetingActionButtonVariants({ variant, size }), className)}
                disabled={isLoading}
                {...props}
            >
                {isLoading ? <Loader className={cn(iconSize, "animate-spin")} /> : <Icon className={iconSize} />}
            </button>
        );
    }
);
MeetingActionButton.displayName = "MeetingActionButton";
//#endregion

//#region Badge Components
export function MeetingCountBadge({ count }: { count: number }) {
    if (count <= 0) return null;
    return (
        <div className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 border-2 border-surface">
            <span className="text-[10px] font-bold text-white leading-none">
                {count > 99 ? '99+' : count}
            </span>
        </div>
    );
}

export function MeetingErrorBadge({ className }: { className?: string }) {
    return (
        <div className={cn("absolute cursor-pointer -top-0.75 -right-0.75 flex items-center justify-center size-5 rounded-full bg-[#fa7b17] text-white", className)}>
            <BadgeAlert className="size-4" />
        </div>
    );
}
//#endregion

//#region Meeting Action (with Tooltip)
export function MeetingAction(props: MeetingActionButtonProps & { badge?: React.ReactNode; wrapperClassName?: string }) {
    return (
        <TooltipView
            trigger={
                <div className={cn("relative", props.wrapperClassName)}>
                    <MeetingActionButton {...props} />
                    {props.badge}
                </div>
            }
            content={props.label}
            contentProps={{ side: "top", sideOffset: 12 }}
        />
    );
}
//#endregion