"use client"

import { Video } from "lucide-react";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";

interface ActiveAppointmentBadgeProps {
    apptId: string;
}

/**
 * Badge component to display the active appointment ID at the top of the page
 */
export function ActiveAppointmentBadge({ apptId }: ActiveAppointmentBadgeProps) {
    return (
        <div className="bg-primary/10 border border-primary text-primary px-4 py-2 rounded-md flex items-center gap-2">
            <Video className="size-4" />
            <span className="text-sm font-medium">
                Active Appointment: {formatHashedId(apptId)}
            </span>
        </div>
    );
}
