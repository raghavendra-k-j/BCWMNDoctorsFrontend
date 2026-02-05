import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from "@/ui/components/empty";
import { Button } from "@/ui/components/button";

//#region Loading State
//Code Review: COMPLETED
export function DataTableLoader() {
    return (<Center className="min-h-24">
        <Spinner />
    </Center>);
}
//#endregion

//#region Error State
//Code Review: COMPLETED
export type DataTableErrorProps = {
    icon?: React.ReactNode;
    message?: string;
    description?: string | null;
    retryOptions?: {
        label?: string;
        onRetry: () => void;
    };
}

export function DataTableError({
    icon,
    message,
    description,
    retryOptions,
}: DataTableErrorProps) {
    return (
        <Empty>
            <EmptyHeader>
                {icon && <EmptyMedia variant="icon">{icon}</EmptyMedia>}
                {message && <EmptyTitle>{message}</EmptyTitle>}
                {description && <EmptyDescription>{description}</EmptyDescription>}
            </EmptyHeader>
            {retryOptions && (
                <EmptyContent>
                    <Button onClick={retryOptions.onRetry}>
                        {retryOptions.label || "Retry"}
                    </Button>
                </EmptyContent>
            )}
        </Empty>
    );
}
//#endregion

//#region Empty State
//Code Review: COMPLETED
export function DataTableEmpty({
    icon,
    messsage,
    description,
    content
}: {
    icon?: React.ReactNode;
    messsage?: string;
    description?: string;
    content?: React.ReactNode;
}) {
    return (
        <Empty>
            <EmptyHeader>
                {icon && <EmptyMedia variant="icon">{icon}</EmptyMedia>}
                {messsage && <EmptyTitle>{messsage}</EmptyTitle>}
                {description && <EmptyDescription>{description}</EmptyDescription>}
                {content && <EmptyContent>{content}</EmptyContent>}
            </EmptyHeader>
        </Empty>
    );
}
//#endregion