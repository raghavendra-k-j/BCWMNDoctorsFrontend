import { cva, type VariantProps } from "class-variance-authority";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";

//region Menu Button
const menuButtonVariants = cva(
    "flex items-center gap-3 w-full px-3 py-2 rounded-[var(--call-room-menu-btn-radius)] cursor-pointer text-sm font-medium transition-all duration-200",
    {
        variants: {
            variant: {
                "default": "text-[var(--meeting-action-btn-text)] hover:bg-[var(--meeting-action-btn-bg-hover)]",
                "default-active": "bg-[var(--meeting-action-btn-active-bg)] text-[var(--meeting-action-btn-active-text)] border-[var(--meeting-action-btn-active-border)]",
                "destructive": "text-[var(--meeting-action-btn-destructive-text)] hover:bg-[var(--meeting-action-btn-destructive-bg-hover)]",
                "destructive-soft": "text-[var(--meeting-action-btn-destructive-soft-text)] hover:bg-[var(--meeting-action-btn-destructive-soft-bg-hover)]",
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

//region Popover Menu
export type MeetingMenuItem = {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick: () => void;
    variant?: VariantProps<typeof menuButtonVariants>["variant"];
};

export function MeetingPopoverMenu({
    trigger,
    items
}: {
    trigger: React.ReactNode;
    items: MeetingMenuItem[];
}) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                {trigger}
            </PopoverTrigger>
            <PopoverContent className="bg-(--call-room-popover-bg) border-(--call-room-popover-border) p-1">
                {items.map((item, index) => (
                    <MeetingMenuButton
                        key={index}
                        icon={item.icon}
                        label={item.label}
                        onClick={item.onClick}
                        variant={item.variant}
                    />
                ))}
            </PopoverContent>
        </Popover>
    );
}
//endregion