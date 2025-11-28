import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { cva, type VariantProps } from "class-variance-authority";

//region Control Button
export const meetingButtonVariants = cva(
    [
        "relative group",
        "flex items-center justify-center",
        "w-10 h-10 sm:w-12 sm:h-12",
        "rounded-xl sm:rounded-2xl",
        "transition-all duration-200",
        "focus:outline-none focus-visible:ring-2",
        "active:scale-95",
        "border",
        "shadow-lg"
    ],
    {
        variants: {
            variant: {
                "default": [
                    "bg-[var(--meeting-btn-default-bg)] hover:bg-[var(--meeting-btn-default-bg-hover)]",
                    "text-[var(--meeting-btn-default-text)] hover:text-[var(--meeting-btn-default-text-hover)]",
                    "border-[var(--meeting-btn-default-border)] hover:border-[var(--meeting-btn-default-border-hover)]",
                    "shadow-[var(--meeting-btn-default-shadow)] hover:shadow-xl hover:shadow-[var(--meeting-btn-default-shadow-hover)]",
                    "focus-visible:ring-[var(--meeting-btn-focus-ring)]"
                ],
                "default-active": [
                    "bg-[var(--meeting-btn-default-active-bg)]",
                    "text-[var(--meeting-btn-default-active-text)]",
                    "border-[var(--meeting-btn-default-active-border)]",
                    "shadow-[var(--meeting-btn-default-active-shadow)]",
                    "focus-visible:ring-[var(--meeting-btn-focus-ring)]"
                ],
                "destructive-soft": [
                    "bg-[var(--meeting-btn-destructive-soft-bg)] hover:bg-[var(--meeting-btn-destructive-soft-bg-hover)]",
                    "text-[var(--meeting-btn-destructive-soft-text)] hover:text-[var(--meeting-btn-destructive-soft-text-hover)]",
                    "border-[var(--meeting-btn-destructive-soft-border)] hover:border-[var(--meeting-btn-destructive-soft-border-hover)]",
                    "shadow-[var(--meeting-btn-destructive-soft-shadow)] hover:shadow-xl hover:shadow-[var(--meeting-btn-destructive-soft-shadow-hover)]",
                    "focus-visible:ring-[var(--meeting-btn-focus-ring)]"
                ],
                "destructive": [
                    "bg-[var(--meeting-btn-destructive-bg)] hover:bg-[var(--meeting-btn-destructive-bg-hover)]",
                    "text-[var(--meeting-btn-destructive-text)]",
                    "border-[var(--meeting-btn-destructive-border)] hover:border-[var(--meeting-btn-destructive-border-hover)]",
                    "shadow-[var(--meeting-btn-destructive-shadow)] hover:shadow-xl hover:shadow-[var(--meeting-btn-destructive-shadow-hover)]",
                    "focus-visible:ring-[var(--meeting-btn-focus-ring)]"
                ]
            }
        },
        defaultVariants: {
            variant: "default"
        }
    }
);

type MeetingButtonProps = {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick: () => void;
    className?: string;
} & VariantProps<typeof meetingButtonVariants>;

export function MeetingButton({
    icon: Icon,
    label,
    onClick,
    variant,
    className
}: MeetingButtonProps) {
    return (
        <TooltipView
            trigger={(
                <button
                    type="button"
                    onClick={onClick}
                    aria-label={label}
                    className={cn(meetingButtonVariants({ variant }), className)}
                >
                    <Icon className="size-5" />
                </button>
            )}
            content={label}
            contentProps={{ side: "top", sideOffset: 8 }}
        />
    );
}




export function MeetingControlsGroup({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-2 sm:gap-3">
            {children}
        </div>
    );
}

export function MeetingControlsDivider() {
    return <div className="w-px h-8 sm:h-9 bg-(--meeting-divider-color)" />;
}
//endregion



//region Menu Button
const menuButtonVariants = cva(
    [
        "flex items-center gap-3 w-full px-4 py-3 rounded-xl",
        "text-sm font-medium",
        "transition-all duration-200",
        "border",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--meeting-btn-focus-ring)]",
        "active:scale-[0.98]"
    ],
    {
        variants: {
            variant: {
                default: [
                    "bg-[var(--meeting-menu-btn-default-bg)] hover:bg-[var(--meeting-menu-btn-default-bg-hover)]",
                    "text-[var(--meeting-menu-btn-default-text)] hover:text-[var(--meeting-menu-btn-default-text-hover)]",
                    "border-[var(--meeting-menu-btn-default-border)] hover:border-[var(--meeting-menu-btn-default-border-hover)]"
                ],
                active: [
                    "bg-[var(--meeting-menu-btn-active-bg)] hover:bg-[var(--meeting-menu-btn-active-bg-hover)]",
                    "text-[var(--meeting-menu-btn-active-text)]",
                    "border-[var(--meeting-menu-btn-active-border)]"
                ],
                "destructive-soft": [
                    "bg-[var(--meeting-btn-destructive-soft-bg)] hover:bg-[var(--meeting-btn-destructive-soft-bg-hover)]",
                    "text-[var(--meeting-btn-destructive-soft-text)] hover:text-[var(--meeting-btn-destructive-soft-text-hover)]",
                    "border-[var(--meeting-btn-destructive-soft-border)] hover:border-[var(--meeting-btn-destructive-soft-border-hover)]"
                ]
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
    isActive?: boolean;
} & VariantProps<typeof menuButtonVariants>;

export function MeetingMenuButton({
    icon: Icon,
    label,
    onClick,
    isActive,
    variant
}: MeetingMenuButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={menuButtonVariants({ variant })}
        >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="flex-1 text-left">{label}</span>
        </button>
    );
}
//endregion