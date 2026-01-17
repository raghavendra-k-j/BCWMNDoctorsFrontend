import i18n from "@/i18n/i18n";
import { baseNamespace } from "@/i18n/namespaces";
import { AppError } from "./app-error";

export function toAppError(error: unknown): AppError {
    if (error instanceof AppError) return error;
    return createUnexpectedAppError(error);
}

function createUnexpectedAppError(error: unknown): AppError {
    return new AppError({
        message: i18n.t("errors.unexpected.title", { ns: baseNamespace }),
        description: i18n.t("errors.unexpected.description", { ns: baseNamespace }),
        debugMessage: error instanceof Error ? error.message : String(error),
    });
}
