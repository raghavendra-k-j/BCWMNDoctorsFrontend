import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";

type FooterProps = {
    children: ReactNode;
    className?: string;
};

export function CreateAppointmentFooter({ children, className }: FooterProps) {
    return (
        <div className={cn("flex justify-end gap-3 px-6 py-2 border-t border-default bg-surface", className)}>
            {children}
        </div>
    );
}