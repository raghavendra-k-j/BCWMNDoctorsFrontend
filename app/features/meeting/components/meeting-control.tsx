import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import React from "react";

//#region Control Button
export const meetingControlButtonVariants = cva(
    "size-10 sm:size-12 flex outline-none items-center justify-center rounded-full transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] cursor-pointer border border-white/10 focus:ring-4 focus:ring-(--meeting-control-btn-focus-ring-color) hover:shadow-[0_0_15px_rgba(255,255,255,0.15)]",
    {
        variants: {
            variant: {
                "default": "bg-[var(--meeting-control-btn-bg)] text-[var(--meeting-control-btn-text)] border-[var(--meeting-control-btn-border)] hover:bg-[var(--meeting-control-btn-bg-hover)]",
                "default-active": "bg-[var(--meeting-control-btn-active-bg)] text-[var(--meeting-control-btn-active-text)] border-[var(--meeting-control-btn-active-border)] hover:bg-[var(--meeting-control-btn-active-bg-hover)]",
                "destructive-soft": "bg-[var(--meeting-control-btn-destructive-soft-bg)] text-[var(--meeting-control-btn-destructive-soft-text)] border-[var(--meeting-control-btn-destructive-soft-border)] hover:bg-[var(--meeting-control-btn-destructive-soft-bg-hover)]",
                "destructive": "bg-[var(--meeting-control-btn-destructive-bg)] text-[var(--meeting-control-btn-destructive-text)] border-[var(--meeting-control-btn-destructive-border)] hover:bg-[var(--meeting-control-btn-destructive-bg-hover)]"
            },
        },
        defaultVariants: {
            variant: "default",
        }
    }
);

type MeetingControlProps = {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick?: (e: React.MouseEvent) => void;
    className?: string;
} & VariantProps<typeof meetingControlButtonVariants>;

export const MeetingControlButton = React.forwardRef<HTMLButtonElement, MeetingControlProps>(
    ({ icon: Icon, label, onClick, variant, className, ...props }, ref) => {
        return (
            <button
                ref={ref}
                type="button"
                onClick={onClick}
                aria-label={label}
                className={cn(meetingControlButtonVariants({ variant }), className)}
                {...props}
            >
                <Icon className="size-5" />
            </button>
        );
    }
);
MeetingControlButton.displayName = "MeetingControlButton";

export function MeetingControl(props: MeetingControlProps) {
    return (
        <TooltipView
            trigger={<MeetingControlButton {...props} />}
            content={props.label}
            contentProps={{ side: "top", sideOffset: 12 }}
        />
    );
}

export function MeetingControlsGroup({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-2 md:gap-3">
            {children}
        </div>
    );
}
//#endregion

//region Menu Button
const menuButtonVariants = cva(
    "flex items-center gap-3 w-full px-3 py-2 rounded-[var(--meeting-menu-btn-radius)] cursor-pointer text-sm font-medium transition-all duration-200",
    {
        variants: {
            variant: {
                "default": "text-(--meeting-text-default) hover:bg-[var(--meeting-menu-btn-hover-bg)]",
                "default-active": "bg-[var(--meeting-menu-btn-active-bg)] text-(--meeting-text-default)",
                "destructive": "text-[var(--meeting-menu-btn-destructive-text)] hover:bg-[var(--meeting-menu-btn-destructive-hover-bg)]",
                "destructive-soft": "text-[var(--meeting-menu-btn-destructive-text)] hover:bg-[var(--meeting-menu-btn-destructive-hover-bg)]",
            }
        },
        defaultVariants: {
            variant: "default"
        }
    }
);

export type MeetingMenuButtonProps = {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick: () => void;
} & VariantProps<typeof menuButtonVariants>;

export function MeetingMenuButton({
    icon: Icon,
    label,
    onClick,
    variant
}: MeetingMenuButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={menuButtonVariants({ variant })}
        >
            <Icon className="size-5 shrink-0" />
            <span className="flex-1 text-left">{label}</span>
        </button>
    );
}
//endregion