
export type AppEnvProps = {
    apiUrl: string;
    facilityId: number;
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
    get apiUrl() { return ensureEnv().apiUrl; },
    get facilityId() { return ensureEnv().facilityId; },
    get toProps() { return { ...ensureEnv() }; },
};

export type AppEnvType = typeof appEnv;
