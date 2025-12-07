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

export function MeetingErrorView({ message, description, actions }: MeetingErrorViewProps) {
    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon" className="rounded-full bg-(--meeting-bg)">
                    <AlertCircle className="size-10 text-destructive" />
                </EmptyMedia>
                {message && <EmptyTitle className="font-semibold text-2xl">{message}</EmptyTitle>}
                {description && <EmptyDescription className="text-base">{description}</EmptyDescription>}
            </EmptyHeader>
            <EmptyContent>
                {actions}
            </EmptyContent>
        </Empty>
    );
}