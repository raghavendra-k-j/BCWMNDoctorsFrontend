import type { FacilityConfig } from "@/domain/common/models/facility-config";
import { appEnv } from "./app-env";

let _facilityConfig: FacilityConfig | null = null;

/**
 * Sets the facility configuration singleton.
 * Must be called during bootstrap before any config access.
 */
export function setFacilityConfig(config: FacilityConfig): void {
    _facilityConfig = config;
}

/**
 * Returns the initialized config or throws if uninitialized.
 */
function ensureConfig(): FacilityConfig {
    if (!_facilityConfig) {
        throw new Error("Facility config not initialized. Call setFacilityConfig() before access.");
    }
    return _facilityConfig;
}

/**
 * Accessor for facility config properties. 
 * All fields are loaded from the current FacilityConfig instance.
 */
export const facilityConfig = {
    get facilityId(): string { return appEnv.facilityId.toString(); },
    get branchId() { return appEnv.branchId; },
    get dateFormat() { return ensureConfig().dateFormat; },
    get dateTimeFormat() { return ensureConfig().dateTimeFormat; },
    get timeFormat() { return ensureConfig().timeFormat; },
    get dateRangeFormat() { return ensureConfig().dateRangeFormat; },
    get facilityName() { return ensureConfig().facilityName; },
    get logo() { return ensureConfig().logo; },
    get printableName() { return ensureConfig().printableName; },
    get brandName() { return ensureConfig().brandName; },
    get developerBrandingName() { return ensureConfig().developerBrandingName; },
    get developerBrandingURL() { return ensureConfig().developerBrandingURL; },
    get defaultContactEmail() { return ensureConfig().defaultContactEmail; },
    get address() { return ensureConfig().address; },
    get legalLinks() { return ensureConfig().legalLinks; },
    get toProps() { return ensureConfig(); }
};

export type FacilityConfigType = typeof facilityConfig;
