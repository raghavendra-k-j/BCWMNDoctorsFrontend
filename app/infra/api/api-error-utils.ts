import { toAppError } from '@/core/error/app-error-factory';
import i18n from '@/i18n/i18n';
import { baseNamespace } from '@/i18n/namespaces';
import { AxiosError } from 'axios';
import { AppError } from '../../core/error/app-error';
import { ApiError } from './api-error';

export function parseApiError(error: any): AppError {
    if (error instanceof AxiosError) {
        if (error.code === 'ERR_NETWORK' || !error.response) {
            return new AppError({
                message: i18n.t("errors.connectionError.title", { ns: baseNamespace }),
                description: i18n.t("errors.connectionError.description", { ns: baseNamespace }),
            });
        }
        const response = error.response;
        const data = response.data as any;
        let title: string;
        let detail: string | null = null;

        if (data) {
            title = data.title || `HTTP ${response.status}`;
            detail = data.detail || null;
        } else {
            title = i18n.t("errors.unexpected.title", { ns: baseNamespace });
            detail = i18n.t("errors.unexpected.description", { ns: baseNamespace });
        }

        return new ApiError({
            message: title,
            description: detail,
            statusCode: response.status,
            code: response.data.errorCode
        });
    }

    return toAppError(error);
}
