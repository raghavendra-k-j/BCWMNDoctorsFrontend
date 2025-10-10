import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import type { AuthToken } from '@/domain/common/models/auth-token';

let _api: AxiosInstance | null = null;

interface CustomAxiosRequestConfig extends AxiosRequestConfig {
    _retry?: boolean;
    skipAuth?: boolean;
}

export const api = {
    get client(): AxiosInstance {
        if (!_api) {
            throw new Error("API client not initialized. Call createApi() first.");
        }
        return _api;
    },
};

export function createApi({ baseURL }: { baseURL: string }) {
    if (_api) {
        throw new Error("API client is already created");
    }
    _api = axios.create({
        baseURL,
        headers: {
            'Content-Type': 'application/json',
        },
    });
}

export type AuthInterceptorParams = {
    getAuthToken: () => AuthToken | null;
    getNewAuthToken: () => Promise<AuthToken | null>;
};

export function addAuthInterceptor({
    getAuthToken,
    getNewAuthToken,
}: AuthInterceptorParams) {
    if (!_api) {
        throw new Error("API client is not created yet. Call createApi() first.");
    }

    let isRefreshing = false;
    let failedQueue: Array<{
        resolve: (token: AuthToken | null) => void;
        reject: (error: any) => void;
    }> = [];

    const processQueue = (error: any, token: AuthToken | null = null) => {
        failedQueue.forEach(({ resolve, reject }) => {
            if (error) reject(error);
            else resolve(token);
        });
        failedQueue = [];
    };

    _api.interceptors.request.use(
        (config) => {
            const customConfig = config as CustomAxiosRequestConfig;
            // Skip adding auth header for refresh token requests
            if (customConfig.skipAuth || config.url?.includes('/refresh')) {
                return config;
            }

            const token = getAuthToken();
            if (token?.accessToken) {
                config.headers = config.headers || {};
                config.headers['Authorization'] = `Bearer ${token.accessToken}`;
            }
            return config;
        },
        (error) => Promise.reject(error)
    );

    _api.interceptors.response.use(
        (response) => response,
        async (error) => {
            const originalRequest = error.config as CustomAxiosRequestConfig;
            if (error.response?.status === 401 && !originalRequest._retry) {
                if (isRefreshing) {
                    return new Promise<AuthToken | null>((resolve, reject) => {
                        failedQueue.push({ resolve, reject });
                    }).then((token) => {
                        if (token?.accessToken) {
                            originalRequest.headers = originalRequest.headers || {};
                            originalRequest.headers['Authorization'] = `Bearer ${token.accessToken}`;
                        }
                        return _api!(originalRequest);
                    });
                }

                originalRequest._retry = true;
                isRefreshing = true;

                try {
                    const newToken = await getNewAuthToken();
                    if (newToken?.accessToken) {
                        processQueue(null, newToken);
                        originalRequest.headers = originalRequest.headers || {};
                        originalRequest.headers['Authorization'] = `Bearer ${newToken.accessToken}`;
                        return _api!(originalRequest);
                    } else {
                        const err = new Error("Failed to refresh token");
                        processQueue(err, null);
                        return Promise.reject(err);
                    }
                } catch (refreshError) {
                    processQueue(refreshError, null);
                    return Promise.reject(refreshError);
                } finally {
                    isRefreshing = false;
                }
            }
            return Promise.reject(error);
        }
    );
}