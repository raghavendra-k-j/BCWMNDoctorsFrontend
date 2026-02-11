import type { AuthToken } from '@/domain/common/models/auth-token';
import { facilityConfig } from '@/core/config/facility-config';
import axios, { type AxiosInstance, type AxiosRequestConfig, type InternalAxiosRequestConfig, type AxiosRequestHeaders } from 'axios';

//#region Types and Private State
interface CustomAxiosRequestConfig extends AxiosRequestConfig {
    _retry?: boolean;
    skipAuth?: boolean;
}

export type AuthInterceptorParams = {
    getAuthToken: () => AuthToken | null;
};

type InterceptorCleanup = () => void;

let _api: AxiosInstance | null = null;
let _interceptorsRegistered = false;
//#endregion

//#region API Client Creation
/**
 * Creates the global API client instance
 */
export function createApi({ baseURL }: { baseURL: string }): void {
    if (_api) {
        throw new Error("API client is already created. Use api.client to access it.");
    }

    _api = axios.create({
        baseURL,
        headers: {
            'Content-Type': 'application/json',
        },
    });
}

/**
 * Destroys the API client and cleans up resources
 */
export function destroyApi(): void {
    _api = null;
    _interceptorsRegistered = false;
}
//#endregion

//#region API Client Access
export const api = {
    get client(): AxiosInstance {
        if (!_api) {
            throw new Error(
                "API client not initialized. Call createApi({ baseURL: '...' }) first."
            );
        }
        return _api;
    },

    get isInitialized(): boolean {
        return _api !== null;
    },
};
//#endregion

//#region Auth Interceptor
/**
 * Adds authentication interceptors to the API client
 */
export function addAuthInterceptor({
    getAuthToken,
}: AuthInterceptorParams): InterceptorCleanup {
    if (!_api) {
        throw new Error(
            "API client is not created yet. Call createApi({ baseURL: '...' }) first."
        );
    }

    if (_interceptorsRegistered) {
        throw new Error(
            "Auth interceptors are already registered."
        );
    }

    const requestInterceptorId = _api.interceptors.request.use(
        (config: InternalAxiosRequestConfig) => {
            const customConfig = config as CustomAxiosRequestConfig & InternalAxiosRequestConfig;
            
            try {
                if (facilityConfig.facilityId) {
                    if (!config.headers) {
                        config.headers = {} as AxiosRequestHeaders;
                    }
                    const headersAny = config.headers as Record<string, any>;
                    headersAny['X-Facility-Id'] = facilityConfig.facilityId;
                }
            } catch (e) {
                // Ignore if facility config is not initialized or accessible
            }

            if (customConfig.skipAuth) return config;

            const token = getAuthToken();
            if (token?.accessToken) {
                if (!config.headers) {
                    config.headers = {} as AxiosRequestHeaders;
                }
                const headersAny = config.headers as Record<string, any>;
                // Do not overwrite an explicitly provided Authorization header
                if (!headersAny['Authorization'] && !headersAny['authorization']) {
                    headersAny['Authorization'] = `${token.type} ${token.accessToken}`;
                }
            }
            return config;
        },
        (error) => Promise.reject(error)
    );

    const responseInterceptorId = _api.interceptors.response.use(
        (response) => response,
        (error) => {
            if (error.response?.status === 401) {
                console.warn('Unauthorized request detected');
            }
            return Promise.reject(error);
        }
    );

    _interceptorsRegistered = true;

    return () => {
        if (_api) {
            _api.interceptors.request.eject(requestInterceptorId);
            _api.interceptors.response.eject(responseInterceptorId);
            _interceptorsRegistered = false;
        }
    };
}
//#endregion

//#region URL Builder
/**
 * Builds a full URL from the API baseURL and a relative path
 */
export function apiUrl({ path }: { path: string }): string {
    if (!_api) {
        throw new Error("API client is not created yet.");
    }

    const baseURL = _api.defaults.baseURL;
    if (!baseURL) {
        throw new Error("API client baseURL is not configured.");
    }

    const normalizedBaseURL = baseURL.endsWith('/') ? baseURL.slice(0, -1) : baseURL;
    const normalizedPath = path.startsWith('/') ? path.slice(1) : path;

    return `${normalizedBaseURL}/${normalizedPath}`;
}
//#endregion