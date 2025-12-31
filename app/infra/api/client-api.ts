import axios, { type AxiosInstance } from 'axios';

let _clientApi: AxiosInstance | null = null;

function getBaseUrl(): string {
    const base = import.meta.env.BASE_URL ?? '/';
    return `${window.location.origin}${base === '/' ? '' : base}`;
}

export function createClientApi(): void {
    if (_clientApi) {
        throw new Error("Client API is already created.");
    }

    _clientApi = axios.create({
        baseURL: getBaseUrl(),
        headers: {
            'Content-Type': 'application/json',
        },
    });
}

export function destroyClientApi(): void {
    _clientApi = null;
}

export const clientApi = {
    get client(): AxiosInstance {
        if (!_clientApi) {
            throw new Error("Client API not initialized. Call createClientApi() first.");
        }
        return _clientApi;
    },

    get isInitialized(): boolean {
        return _clientApi !== null;
    },
};


