import axios, { type AxiosInstance } from 'axios';
import https from 'https';

let _serverApi: AxiosInstance | null = null;

export const serverApi = {
    get client(): AxiosInstance {
        if (!_serverApi) {
            throw new Error("Server API client not initialized. Call createServerApi() first.");
        }
        return _serverApi;
    },
};

const PRINT_LOGS = true;
const PRINT_STACK_TRACES = true;


export function createServerApi({ baseURL }: { baseURL: string }) {
    if (_serverApi) {
        console.info("Server API client already initialized.");
    }
    _serverApi = axios.create({
        baseURL,
        headers: {
            'Content-Type': 'application/json',
        },
        httpsAgent: new https.Agent({
            rejectUnauthorized: false
        })
    });

    if (PRINT_LOGS) {
        // Request interceptor
        _serverApi.interceptors.request.use(
            (config) => {
                return config;
            },
            (error) => {
                console.error('[Server API Request Error]', error);
                return Promise.reject(error);
            }
        );

        // Response interceptor
        _serverApi.interceptors.response.use(
            (response) => {
                return response;
            },
            (error) => {
                const status = error.response?.status;
                console.error(`Request failed with status code: ${status}`);
                if (PRINT_STACK_TRACES) {
                    console.error(error);
                }
                return Promise.reject(error);
            }
        );
    }
}