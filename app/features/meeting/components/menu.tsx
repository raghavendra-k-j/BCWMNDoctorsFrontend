import { cva, type VariantProps } from "class-variance-authority";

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