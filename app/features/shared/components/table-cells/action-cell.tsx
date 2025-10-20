import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover";
import { Button, buttonVariants } from "@/ui/components/button";
import { MoreVertical } from "lucide-react";
import type { ReactNode } from "react";
import type { VariantProps } from "class-variance-authority";

export interface ActionCellItem {
    id?: string;
    label?: string;
    children?: ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
    onClick?: (e: React.MouseEvent) => void | Promise<void>;
    disabled?: boolean;
    variant?: "default" | "destructive";
}

interface ActionCellProps {
    actions: ActionCellItem[];
    className?: string;
    triggerIcon?: React.ComponentType<{ className?: string }>;
    triggerVariant?: VariantProps<typeof buttonVariants>["variant"];
    triggerSize?: VariantProps<typeof buttonVariants>["size"];
}

export function ActionCell({
    actions,
    className,
    triggerIcon: TriggerIcon = MoreVertical,
    triggerVariant = "ghost",
    triggerSize = "icon",
}: ActionCellProps) {
    const trigger = (
        <Button
            variant={triggerVariant}
            size={triggerSize}
            className="shadow-none rounded-full hover:shadow-sm"
            onClick={(e) => e.stopPropagation()}
        >
            <TriggerIcon className="size-4" />
        </Button>
    );

    return (
        <ActionPopover trigger={trigger} contentClassName={className}>
            <div className="px-1 py-1">
                {actions.map((action, index) => (
                    <ActionPopoverItem
                        key={action.id || index}
                        label={action.label}
                        children={action.children}
                        icon={action.icon}
                        onClick={action.onClick}
                        disabled={action.disabled}
                        variant={action.variant}
                    />
                ))}
            </div>
        </ActionPopover>
    );
}