import type { ReactNode } from "react"

export type MeetingErrorViewProps = {
    message?: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
}


export function MeetingErrorView({ message, description, actions }: MeetingErrorViewProps) {
    return (
        <div>
            <p>{message}</p>
            <p>{description}</p>
            {actions}
        </div>
    );
}