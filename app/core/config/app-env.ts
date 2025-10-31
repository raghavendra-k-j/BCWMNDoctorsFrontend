export type AppEnvProps = {
    dateFormat: string;
    dateTimeFormat: string;
    timeFormat: string;
    dateRangeFormat: {
        singleDay: string;
        sameYearStart: string;
        sameYearEnd: string;
        differentYearStart: string;
        differentYearEnd: string;
    };
    brandLogoName: string;
    brandName: string;
    developerBrandingName: string;
    developerBrandingURL: string;
    apiUrl: string;
    defaultContactEmail: string;
    address: {
        line1: string;
        line2: string;
        city: string;
        state: string;
        pincode: string;
    };
    legalLinks: {
        privacyPolicy: string;
        termsOfService: string;
        refundPolicy: string;
        aboutUs: string;
        contactUs: string;
    };
    cookieConsentMode?: "none";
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
    get dateRangeFormat() { return ensureEnv().dateRangeFormat; },
    get brandName() { return ensureEnv().brandName; },
    get brandLogoName() { return ensureEnv().brandLogoName; },
    get apiUrl() { return ensureEnv().apiUrl; },
    get developerBrandingName() { return ensureEnv().developerBrandingName; },
    get developerBrandingURL() { return ensureEnv().developerBrandingURL; },
    get defaultContactEmail() { return ensureEnv().defaultContactEmail; },
    get legalLinks() { return ensureEnv().legalLinks; },
    get address() { return ensureEnv().address; },
    get cookieConsentMode() { return ensureEnv().cookieConsentMode; },
    get toProps() { return { ...ensureEnv() }; },
};

export type AppEnvType = typeof appEnv;
