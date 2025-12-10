import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { cn } from "@/ui/utils/cn";
import { cva, type VariantProps } from "class-variance-authority";
import { useState } from "react";

const popoverMenuItemVariants = cva(
    "flex items-center gap-3 w-full px-3 py-2.5 rounded-(--meeting-popover-item-radius) cursor-pointer text-sm font-medium transition-colors duration-150",
    {
        variants: {
            variant: {
                "default": "text-(--meeting-panel-text-default) hover:bg-(--meeting-popover-item-hover)",
                "destructive": "text-(--meeting-action-btn-destructive-soft-text) hover:bg-(--meeting-action-btn-destructive-soft-bg)",
            }
        },
        defaultVariants: {
            variant: "default"
        }
    }
);

export type PopoverMenuItem = {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick: () => void;
    variant?: VariantProps<typeof popoverMenuItemVariants>["variant"];
    disabled?: boolean;
};

export function PopoverMenu({
    trigger,
    items,
    align = "end",
    side = "bottom"
}: {
    trigger: React.ReactNode;
    items: PopoverMenuItem[];
    align?: "start" | "center" | "end";
    side?: "top" | "right" | "bottom" | "left";
}) {
    const [open, setOpen] = useState(false);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                {trigger}
            </PopoverTrigger>
            <PopoverContent
                align={align}
                side={side}
                sideOffset={8}
                className={cn(
                    "min-w-[160px] p-1.5",
                    "bg-(--meeting-popover-bg)",
                    "rounded-(--meeting-popover-radius) shadow-lg"
                )}
                style={{ border: '1px solid var(--meeting-popover-border)' }}
            >
                <div className="flex flex-col gap-0.5">
                    {items.map((item, index) => (
                        <PopoverMenuItemButton
                            key={index}
                            icon={item.icon}
                            label={item.label}
                            onClick={() => {
                                item.onClick();
                                setOpen(false);
                            }}
                            variant={item.variant}
                            disabled={item.disabled}
                        />
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}

function PopoverMenuItemButton({
    icon: Icon,
    label,
    onClick,
    variant,
    disabled
}: PopoverMenuItem) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={cn(
                popoverMenuItemVariants({ variant }),
                disabled && "opacity-50 cursor-not-allowed"
            )}
        >
            <Icon className="size-4 shrink-0" />
            <span className="flex-1 text-left truncate">{label}</span>
        </button>
    );
}
