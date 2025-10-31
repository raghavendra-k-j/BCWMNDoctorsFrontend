import { AxiosError } from 'axios';
import { ApiError } from './api-error';
import { AppError } from '../../core/error/app-error';

export function parseApiError(error: any): AppError {
    if (error instanceof AxiosError && error.response) {
        const response = error.response;
        const data = response.data as any;
        return new ApiError({
            message: data?.message || `HTTP ${response.status}`,
            description: data?.description || error.message || 'An API error occurred',
            code: data?.code,
            debugMessage: data?.debugMessage,
            statusCode: response.status,
        });
    }
    return AppError.fromAny(error);
}