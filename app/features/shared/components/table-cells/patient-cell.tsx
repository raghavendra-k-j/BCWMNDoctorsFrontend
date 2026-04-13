import { Avatar } from "@/ui/components/avatar";
import { OverflowText } from "@/ui/components/overflow-text/overflow-text";
import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import type { ReactNode } from "react";

interface AdminPatientTableCellProps {
    patientId: string;
    avatarName?: string;
    name: string;
    className?: string;
    asChild?: boolean;
    secondaryText?: ReactNode;
    profileUrl?: string | null;
    onClick?: () => void;
}

export function AdminPatientTableCell({
    patientId,
    avatarName,
    name,
    className,
    asChild,
    secondaryText,
    profileUrl,
    onClick,
    ...props
}: AdminPatientTableCellProps) {
    const Comp = asChild ? Slot : "div";

    return (
        <Comp
            className={cn("flex flex-row gap-2 items-center min-w-0", onClick && "cursor-pointer", className)}
            onClick={onClick}
            {...props}
        >
            <Avatar
                id={patientId}
                name={avatarName}
                imageUrl={profileUrl}
                sizeClass="size-7 shrink-0 rounded-lg"
            />
            <div className="flex flex-col min-w-0">
                <OverflowText text={name} className="text-[length:var(--data-tabe-font-size-default)] font-medium" />
                {secondaryText && (
                    <span className="text-[length:var(--data-tabe-font-size-secondary)] text-secondary">{secondaryText}</span>
                )}
            </div>
        </Comp>
    );
}
