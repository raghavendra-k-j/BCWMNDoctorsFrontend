import type { PatientId } from "@/domain/common/types/patient-id";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import type { ReactNode } from "react";

interface AdminPatientTableCellProps {
    id: PatientId;
    name: string;
    className?: string;
    asChild?: boolean;
    secondaryText?: ReactNode;
    profileUrl?: string;
    onClick?: () => void;
}

export function AdminPatientTableCell({
    id,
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
            className={cn("flex flex-row gap-2 items-center", onClick && "cursor-pointer", className)}
            onClick={onClick}
            {...props}
        >
            <Avatar
                id={id.toString()}
                name={name}
                imageUrl={profileUrl}
                sizeClass="size-7 shrink-0"
            />
            <div className="flex flex-col">
                <span className="font-medium">{name}</span>
                {secondaryText && (
                    <span className="text-sm text-secondary">{secondaryText}</span>
                )}
            </div>
        </Comp>
    );
}