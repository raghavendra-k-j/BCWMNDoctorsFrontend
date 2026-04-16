import { cn } from "@/ui/utils/cn";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { useRef, useState } from "react";
import { Avatar } from "@/ui/components/avatar";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { formatFullName } from "@/core/utils/name";

interface DoctorCellProps {
    doctorId: string;
    firstName: string;
    lastName: string | null;
    salutation?: string | null;
    profilePictureUrl?: string | null;
    speciality?: string | null;
    className?: string;
}

/**
 * A specialized table cell component for doctor information with avatar, name, and specialty.
 * It truncates the doctor's name and shows a tooltip if it overflows, ensuring the table 
 * layout remains consistent.
 */
export function DoctorCell({
    doctorId,
    firstName,
    lastName,
    salutation,
    profilePictureUrl,
    speciality,
    className
}: DoctorCellProps) {
    const nameRef = useRef<HTMLSpanElement>(null);
    const [isOverflowing, setIsOverflowing] = useState(false);

    const handleMouseEnter = () => {
        const nameEl = nameRef.current;
        if (nameEl) {
            setIsOverflowing(nameEl.scrollWidth > nameEl.clientWidth);
        }
    };

    const doctorFullName = formatFullName(firstName, lastName, salutation);

    const inner = (
        <div
            className={cn("flex flex-row gap-2 items-center min-w-0 max-w-full", className)}
            onMouseEnter={handleMouseEnter}
        >
            <Avatar
                id={doctorId}
                name={firstName}
                className="shrink-0"
                imageUrl={serverFileUrlSafe(profilePictureUrl)}
            />
            <div className="flex flex-col gap-0.5 justify-center min-w-0">
                <span
                    ref={nameRef}
                    className={cn("text-[length:var(--data-tabe-font-size-default)] font-medium truncate", isOverflowing && "cursor-pointer")}
                >
                    {doctorFullName}
                </span>
                {speciality && (
                    <span
                        className="text-secondary text-[length:var(--data-tabe-font-size-secondary)] truncate"
                        title={speciality}
                    >
                        {speciality}
                    </span>
                )}
            </div>
        </div>
    );

    if (isOverflowing) {
        return (
            <TooltipView
                trigger={inner}
                content={
                    <div className="font-medium text-[length:var(--data-tabe-font-size-default)] max-h-60 overflow-y-auto pr-1 [scrollbar-width:thin] flex flex-col gap-1">
                        <span className="text-[length:var(--data-tabe-font-size-default)] font-bold">{doctorFullName}</span>
                        {speciality && <span className="text-[length:var(--data-tabe-font-size-secondary)]">{speciality}</span>}
                    </div>
                }
                contentProps={{
                    variant: "light",
                    className: "max-w-xs "
                }}
            />
        );
    }

    return inner;
}
