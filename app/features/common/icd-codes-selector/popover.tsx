import * as Popover from "@radix-ui/react-popover";
import { IcdCodeSelector } from "./view";

export interface IcdCodeSelectorPopoverProps {
    children: React.ReactNode;
}

export function IcdCodeSelectorPopover({ 
    children,
}: IcdCodeSelectorPopoverProps) {
    return (
        <Popover.Root>
            <Popover.Trigger asChild>
                {children}
            </Popover.Trigger>
            <Popover.Content
                style={{
                    width: '100%',
                    height: '100%',
                    maxWidth: 'min(var(--radix-popover-content-available-width), 448px)',
                    maxHeight: 'min(var(--radix-popover-content-available-height), 448px)'
                }}
                className="bg-surface shadow-lg border border-default focus:outline-none overflow-auto rounded-lg"
                asChild
            >
                <IcdCodeSelector />
            </Popover.Content>
        </Popover.Root>
    );
}