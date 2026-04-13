import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ComponentEmpty } from "@/features/common/shared/components/component-empty";
import { ComponentError } from "@/features/common/shared/components/component-error";
import { Center } from "@/ui/components/center";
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
    
    const errorProp = appError || {
        name: "Error",
        message: message || "Something went wrong",
        description: description || undefined,
        allowRetry: true,
    } as AppError;

    return (
        <ComponentError 
            error={errorProp} 
            onRetry={retryOptions?.onRetry} 
        />
    );
}
//#endregion

//#region Empty State
//Code Review: COMPLETED
export function DataTableEmpty({
    icon,
    messsage,
    description,
    content,
    hideIcon = false,
}: {
    icon?: React.ReactNode;
    messsage?: string;
    description?: string;
    content?: React.ReactNode;
    hideIcon?: boolean;
}) {
    const IconWrapper = icon ? () => <span className="flex items-center justify-center">{icon}</span> : undefined;

    return (
        <ComponentEmpty
            message={messsage || "No data available"}
            description={description}
            actions={content}
            icon={IconWrapper}
            hideIcon={hideIcon}
        />
    );
}
//#endregion
