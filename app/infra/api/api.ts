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
};

export function addAuthInterceptor({
    getAuthToken,
}: AuthInterceptorParams) {
    if (!_api) {
        throw new Error("API client is not created yet. Call createApi() first.");
    }

    _api.interceptors.request.use(
        (config) => {
            const customConfig = config as CustomAxiosRequestConfig;
            // Skip adding auth header for auth requests
            if (customConfig.skipAuth) {
                return config;
            }

            const token = getAuthToken();
            if (token?.accessToken) {
                config.headers = config.headers || {};
                config.headers['Authorization'] = `${token.type} ${token.accessToken}`;
            }
            return config;
        },
        (error) => Promise.reject(error)
    );

    _api.interceptors.response.use(
        (response) => response,
        (error) => {
            // No refresh logic, just reject on 401
            return Promise.reject(error);
        }
    );
}