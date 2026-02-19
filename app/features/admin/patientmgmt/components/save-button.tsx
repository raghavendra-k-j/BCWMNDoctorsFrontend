import { Button } from "@/ui/components/button";
import { ButtonGroup } from "@/ui/components/button-group";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover";
import { ChevronDown } from "lucide-react";

/**
 * Reusable save button used for visit forms
 * Supports a primary action and additional options in a dropdown
 * Code Review: COMPLETED
*/
export function VisitSaveButton({
    primaryActionLabel,
    onPrimaryAction,
    options
}: {
    primaryActionLabel: string;
    onPrimaryAction: () => void;
    options: { label: string; onClick: () => void }[]
}) {
    if (!options.length) {
        return <Button onClick={onPrimaryAction}>{primaryActionLabel}</Button>;
    }
    return (<ButtonGroup>
        <Button onClick={onPrimaryAction}>{primaryActionLabel}</Button>
        <ActionPopover
            align="end"
            trigger={<Button
                variant="default"
            >
                <ChevronDown className="size-4" />
            </Button>}>
            {options.map((option, index) => (
                <ActionPopoverItem
                    key={index}
                    label={option.label}
                    onClick={option.onClick}
                />
            ))}
        </ActionPopover>
    </ButtonGroup>);
}