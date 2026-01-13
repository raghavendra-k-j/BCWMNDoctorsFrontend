import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle
} from "@/ui/components/empty";

export interface PatientPageEmptyProps {
    message: string;
    description?: string;
    actions?: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
}

export function PatientPageEmpty({ message, description, actions, icon: Icon }: PatientPageEmptyProps) {
    return (
        <Empty>
            <EmptyHeader>
                {Icon && (
                    <EmptyMedia variant="icon">
                        <Icon className="size-10 text-muted-foreground" />
                    </EmptyMedia>
                )}
                <EmptyTitle className="font-semibold">{message}</EmptyTitle>
                {description && (
                    <EmptyDescription className="text-base">{description}</EmptyDescription>
                )}
            </EmptyHeader>
            {actions && (
                <EmptyContent>
                    {actions}
                </EmptyContent>
            )}
        </Empty>
    );
}
