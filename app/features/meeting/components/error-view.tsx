import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle
} from "@/ui/components/empty";
import { AlertCircle } from "lucide-react";
import type { ReactNode } from "react";

export type MeetingErrorViewProps = {
    message?: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
}

/** Generic error view for the meeting feature with an icon, title, description, and actions. */
export function MeetingErrorView({ message, description, actions }: MeetingErrorViewProps) {
    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon" className="rounded-full bg-(--meeting-error-bg) border border-(--meeting-error-border)">
                    <AlertCircle className="size-10 text-(--meeting-text-error)" />
                </EmptyMedia>
                {message && <EmptyTitle className="font-semibold text-2xl">{message}</EmptyTitle>}
                {description && <EmptyDescription className="text-(--meeting-text-secondary) text-lg">{description}</EmptyDescription>}
            </EmptyHeader>
            <EmptyContent>
                {actions}
            </EmptyContent>
        </Empty>
    );
}