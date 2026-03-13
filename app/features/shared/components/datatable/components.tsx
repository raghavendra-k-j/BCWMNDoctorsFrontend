import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/ui/components/empty";
import { Spinner } from "@/ui/components/spinner";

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
    appError?: AppError;
    retryOptions?: {
        label?: string;
        onRetry: () => void;
    };
}

export function DataTableError({
    icon,
    message,
    description,
    appError,
    retryOptions,
}: DataTableErrorProps) {
    logger.debug("AppError.allowRetry", appError?.allowRetry);
    return (
        <Empty>
            <EmptyHeader>
                {icon && <EmptyMedia variant="icon">{icon}</EmptyMedia>}
                {message && <EmptyTitle>{message}</EmptyTitle>}
                {description && <EmptyDescription>{description}</EmptyDescription>}
            </EmptyHeader>
            {retryOptions && (!appError || appError.allowRetry) && (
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