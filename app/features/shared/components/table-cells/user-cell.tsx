import type { StaffId } from "@/domain/common/types/staff-id";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import type { ReactNode } from "react";

interface AdminUserTableCellProps {
    id: StaffId;
    name: string;
    profileAvatarName: string;
    className?: string;
    asChild?: boolean;
    secondaryText?: ReactNode;
    profileUrl?: string | null;
    onClick?: () => void;
}

export function AdminUserTableCell({
    id,
    name,
    profileAvatarName,
    className,
    asChild,
    secondaryText,
    profileUrl,
    onClick,
    ...props
}: AdminUserTableCellProps) {
    const Comp = asChild ? Slot : "div";

    return (
        <Comp
            className={cn("flex flex-row gap-2 items-center", onClick && "cursor-pointer", className)}
            onClick={onClick}
            {...props}
        >
            <Avatar
                id={id}
                imageUrl={profileUrl}
                name={profileAvatarName}
                sizeClass="size-7 shrink-0"
            />
            <div className="flex flex-col">
                <span className="text-[length:var(--data-tabe-font-size-default)] font-medium">{name}</span>
                {secondaryText && (
                    <span className="text-[length:var(--data-tabe-font-size-secondary)] text-secondary">{secondaryText}</span>
                )}
            </div>
        </Comp>
    );
}