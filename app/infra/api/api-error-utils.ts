import { toAppError } from '@/core/error/app-error-factory';
import { AxiosError } from 'axios';
import { AppError } from '../../core/error/app-error';
import { ApiError } from './api-error';

export function parseApiError(error: any): AppError {
    if (error instanceof AxiosError && error.response) {
        console.error("API Error Response:", error.response);
        const response = error.response;
        const data = response.data as any;
        let title: string;
        let detail: string | null = null;
        if (data) {
            title = data.title || `HTTP ${response.status}`;
            detail = data.detail || null;
        } else {
            title = `HTTP ${response.status}`;
            detail = null;
        }
        return new ApiError({
            message: title,
            description: detail,
            statusCode: response.status,
        });
    }
    return toAppError(error);
}