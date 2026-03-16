import { Button } from "@/ui/components/button";
import { ButtonGroup } from "@/ui/components/button-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { PopoverPortal } from "@radix-ui/react-popover";
import { ChevronDown } from "lucide-react";

/**
 * Reusable save button used for visit forms
 * Supports a primary action and an optional secondary action accessible via a popover
 * Code Review: COMPLETED
*/
export function VisitSaveButton({
    primaryActionLabel,
    onPrimaryAction,
    secondaryAction
}: {
    primaryActionLabel: string;
    onPrimaryAction: () => void;
    secondaryAction?: {
        label: string;
        description?: string;
        onClick: () => void;
    }
}) {
    if (!secondaryAction) {
        return <Button onClick={onPrimaryAction}>{primaryActionLabel}</Button>;
    }
    return (<ButtonGroup>
        <Button onClick={onPrimaryAction}>{primaryActionLabel}</Button>
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    variant="default"
                >
                    <ChevronDown className="size-4" />
                </Button>
            </PopoverTrigger>
            <PopoverPortal>
                <PopoverContent className="max-w-md p-2" collisionPadding={20}>
                    <div className="bg-neutral-100 rounded-md cursor-pointer px-4 py-2" onClick={secondaryAction.onClick}>
                        <div className="font-bold text-sm">{secondaryAction.label}</div>
                        <div className="text-secondary text-sm">
                            {secondaryAction.description}
                        </div>
                    </div>
                </PopoverContent>
            </PopoverPortal>
        </Popover>
    </ButtonGroup>);
}