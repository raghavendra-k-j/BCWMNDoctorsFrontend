export type AppEnvProps = {
    dateFormat: string;
    dateTimeFormat: string;
    timeFormat: string;
    brandLogoName: string;
    brandName: string;
    apiUrl: string;
};

let _appEnv: AppEnvProps | null = null;

export function setAppEnv(env: AppEnvProps) {
    _appEnv = env;
}

function ensureEnv(): AppEnvProps {
    if (!_appEnv) {
        throw new Error(
            "App env not initialized. Call setAppEnv() during bootstrap (root loader + client rehydrate) before reading appEnv."
        );
    }
    return _appEnv;
}

export const appEnv = {
    get dateFormat() { return ensureEnv().dateFormat; },
    get dateTimeFormat() { return ensureEnv().dateTimeFormat; },
    get timeFormat() { return ensureEnv().timeFormat; },
    get brandName() { return ensureEnv().brandName; },
    get brandLogoName() { return ensureEnv().brandLogoName; },
    get apiUrl() { return ensureEnv().apiUrl; },
    get toProps() { return { ...ensureEnv() }; },
};

export type AppEnvType = typeof appEnv;
