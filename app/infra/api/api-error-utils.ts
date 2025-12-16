import { toAppError } from '@/core/error/app-error-factory';
import { AxiosError } from 'axios';
import { AppError } from '../../core/error/app-error';

export function parseApiError(error: any): AppError {
    // No Internet / Network Error
    if (error instanceof AxiosError && !error.response) {
        console.error("Network Error:", error.code, error.message);
        
        // Check for specific timeout/abort errors that might be server-related
        if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
            return new AppError({
                message: 'Network Error',
                description: 'Unable to connect to the server. Please check your connection.',
            });
        }
        
        // Default to "No Internet Connection" for all other network errors
        // This includes ERR_NETWORK and most common no-internet scenarios
        return new AppError({
            message: 'No Internet Connection',
            description: 'Please check your internet connection and try again.',
        });
    }
    
    // API responded with error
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
        
        return new AppError({
            message: title,
            description: detail,
        });
    }
    
    // Other errors
    return toAppError(error);
}