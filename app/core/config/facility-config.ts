import type { FacilityConfig } from "@/domain/common/models/facility-config";
import { appEnv } from "./app-env";

let _facilityConfig: FacilityConfig | null = null;

export function setFacilityConfig(config: FacilityConfig) {
    _facilityConfig = config;
}

function ensureConfig(): FacilityConfig {
    if (!_facilityConfig) {
        throw new Error(
            "Facility config not initialized. Call setFacilityConfig() during bootstrap (root loader + client rehydrate) before reading facilityConfig."
        );
    }
    return _facilityConfig;
}

export const facilityConfig = {
    get facilityId() { return 1; },
    get branchId() { return 1; },
    get dateFormat() { return ensureConfig().dateFormat; },
    get dateTimeFormat() { return ensureConfig().dateTimeFormat; },
    get timeFormat() { return ensureConfig().timeFormat; },
    get dateRangeFormat() { return ensureConfig().dateRangeFormat; },
    get brandLogoName() { return ensureConfig().brandLogoName; },
    get brandName() { return ensureConfig().brandName; },
    get developerBrandingName() { return ensureConfig().developerBrandingName; },
    get developerBrandingURL() { return ensureConfig().developerBrandingURL; },
    get defaultContactEmail() { return ensureConfig().defaultContactEmail; },
    get cookieConsentMode() { return ensureConfig().cookieConsentMode; },
    get address() { return ensureConfig().address; },
    get legalLinks() { return ensureConfig().legalLinks; },
    get toProps() { return ensureConfig().toJson(); },
    get config() { return ensureConfig(); },
};

export type FacilityConfigType = typeof facilityConfig;
