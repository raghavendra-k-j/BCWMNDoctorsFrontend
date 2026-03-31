import { toAppError } from '@/core/error/app-error-factory';
import { AxiosError } from 'axios';
import { AppError } from '../../core/error/app-error';
import { ApiError } from './api-error';

export function parseApiError(error: any): AppError {
    if (error instanceof AxiosError) {
        if (error.code === 'ERR_NETWORK' || !error.response) {
            return new ApiError({
                message: "Unable to Connect",
                description: "Please check your internet connection and try again. If the issue persists, our server may be temporarily down.",
                statusCode: 0,
            });
        }
        const response = error.response;
        const data = response.data as any;
        let title: string;
        let detail: string | null = null;
        if (data) {
            title = data.title ?? data.message ?? "Something Went Wrong";
            detail = data.detail ?? null;
        }
        else {
            title = "Something Went Wrong";
            detail = "We're sorry, but an unexpected error occurred. Please try again or contact support if the problem persists.";
        }
        const status = response.status;
        const isAuthError = status === 401 || status === 403;
        const isServerError = status >= 500;
        const allowRetry = !(isAuthError || isServerError);

        return new ApiError({
            message: title,
            description: detail,
            statusCode: status,
            code: data?.errorCode,
            data: data?.data,
            allowRetry: allowRetry,
        });
    }
    return toAppError(error);
}
