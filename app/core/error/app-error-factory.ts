import { AppError } from "./app-error";

export function toAppError(error: unknown): AppError {
    if (error instanceof AppError) return error;
    return createUnexpectedAppError(error);
}

function createUnexpectedAppError(error: unknown): AppError {
    return new AppError({
        message: "Something Went Wrong",
        description: "We're sorry, but an unexpected error occurred. Please try again or contact support if the problem persists.",
        debugMessage: error instanceof Error ? error.message : String(error),
    });
}
