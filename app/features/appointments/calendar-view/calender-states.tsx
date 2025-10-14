import { CalendarDaysIcon, AlertTriangleIcon } from "lucide-react";
import { Spinner } from "@/ui/components/spinner";
import { Button } from "@/ui/components/button";
import { EasyEmptyState } from "@/features/shared/components/states/easy-empty-state";
import { EasyAppErrorState } from "@/features/shared/components/states/easy-error-state";
import type { AppError } from "@/core/error/app-error";

export function CalendarEmptyState() {
    return (
        <EasyEmptyState
            icon={<CalendarDaysIcon />}
            message="No practitioners available"
            description="There are no practitioners scheduled for this time period."
        />
    );
}

export function CalendarLoadingState() {
    return (
        <EasyEmptyState
            icon={<Spinner />}
            message="Loading calendar..."
            description="Please wait while we load the calendar data."
        />
    );
}

export function CalendarErrorState({ error }: { error: AppError }) {
    return (
        <EasyAppErrorState
            error={error}
            icon={<AlertTriangleIcon />}
            actions={<Button onClick={() => window.location.reload()}>Try again</Button>}
        />
    );
}