import type { FacilityConfig } from "@/domain/common/models/facility-config";
import { setFacilityConfig } from "./facility-config";

export type AppEnvProps = {
    apiUrl: string;
    facilityId: number;
    facilityConfig: FacilityConfig;
};

let _appEnv: AppEnvProps | null = null;

export function setAppEnv(env: AppEnvProps) {
    _appEnv = env;
    setFacilityConfig(env.facilityConfig);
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
    get facilityConfig() { return ensureEnv().facilityConfig; },
    get toProps() { return { ...ensureEnv() }; },
};

export type AppEnvType = typeof appEnv;
