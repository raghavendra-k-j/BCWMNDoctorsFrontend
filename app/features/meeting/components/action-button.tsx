import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import { BadgeAlert, Loader } from "lucide-react";
import React from "react";


//#region Action Controls
export const meetingActionControlVariants = cva(
    "size-10 sm:size-12 flex outline-none items-center justify-center rounded-full transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] cursor-pointer border border-white/10 focus:ring-1 focus:ring-[var(--meeting-action-control-focus-ring)] hover:shadow-[0_0_15px_rgba(255,255,255,0.15)]",
    {
        variants: {
            variant: {
                "default": "bg-[var(--meeting-action-control-bg)] text-[var(--meeting-action-control-text)] border-[var(--meeting-action-control-border)] hover:bg-[var(--meeting-action-control-bg-hover)]",
                "active": "bg-[var(--meeting-action-control-active-bg)] text-[var(--meeting-action-control-active-text)] border-[var(--meeting-action-control-active-border)] hover:bg-[var(--meeting-action-control-active-bg-hover)]",
                "danger-soft": "bg-[var(--meeting-action-control-danger-soft-bg)] text-[var(--meeting-action-control-danger-soft-text)] border-[var(--meeting-action-control-danger-soft-border)] hover:bg-[var(--meeting-action-control-danger-soft-bg-hover)]",
                "danger": "bg-[var(--meeting-action-control-danger-bg)] text-[var(--meeting-action-control-danger-text)] border-[var(--meeting-action-control-danger-border)] hover:bg-[var(--meeting-action-control-danger-bg-hover)]"
            },
        },
        defaultVariants: {
            variant: "default",
        }
    }
);


type MeetingActionControlProps = {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick?: (e: React.MouseEvent) => void;
    className?: string;
    isLoading?: boolean;
} & VariantProps<typeof meetingActionControlVariants>;


export const MeetingActionControl = React.forwardRef<HTMLButtonElement, MeetingActionControlProps>(
    ({ icon: Icon, label, onClick, variant, className, isLoading, ...props }, ref) => {
        return (
            <button
                ref={ref}
                type="button"
                onClick={onClick}
                aria-label={label}
                className={cn(meetingActionControlVariants({ variant }), className)}
                disabled={isLoading}
                {...props}
            >
                {isLoading ? <Loader className="size-5 animate-spin" /> : <Icon className="size-5" />}
            </button>
        );
    }
);
MeetingActionControl.displayName = "MeetingActionControl";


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


export function MeetingAction(props: MeetingActionControlProps & { badge?: React.ReactNode }) {
    return (
        <TooltipView
            trigger={
                <div className="relative">
                    <MeetingActionControl {...props} />
                    {props.badge}
                </div>
            }
            content={props.label}
            contentProps={{ side: "top", sideOffset: 12 }}
        />
    );
}


//#region Menu Items
const meetingMenuItemVariants = cva(
    "flex items-center gap-3 w-full px-3 py-2 rounded-[var(--meeting-menu-item-radius)] cursor-pointer text-sm font-medium transition-all duration-200",
    {
        variants: {
            variant: {
                "default": "text-[var(--meeting-menu-item-text)] hover:bg-[var(--meeting-menu-item-hover-bg)]",
                "active": "bg-[var(--meeting-menu-item-active-bg)] text-[var(--meeting-menu-item-text)]",
                "danger": "text-[var(--meeting-menu-item-danger-text)] hover:bg-[var(--meeting-menu-item-danger-hover-bg)]",
            }
        },
        defaultVariants: {
            variant: "default"
        }
    }
);


export type MeetingMenuItemProps = {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick: () => void;
} & VariantProps<typeof meetingMenuItemVariants>;


export function MeetingMenuItem({
    icon: Icon,
    label,
    onClick,
    variant
}: MeetingMenuItemProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={meetingMenuItemVariants({ variant })}
        >
            <Icon className="size-5 shrink-0" />
            <span className="flex-1 text-left">{label}</span>
        </button>
    );
}
//#endregion
