import type { JsonObject } from "@/core/types/json";

export type FacilityConfigProps = {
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
    defaultContactEmail: string;
    cookieConsentMode: string;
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
};

export class FacilityConfig {

    public readonly dateFormat: string;
    public readonly dateTimeFormat: string;
    public readonly timeFormat: string;
    public readonly dateRangeFormat: {
        singleDay: string;
        sameYearStart: string;
        sameYearEnd: string;
        differentYearStart: string;
        differentYearEnd: string;
    };
    public readonly brandLogoName: string;
    public readonly brandName: string;
    public readonly developerBrandingName: string;
    public readonly developerBrandingURL: string;
    public readonly defaultContactEmail: string;
    public readonly cookieConsentMode: string;
    public readonly address: {
        line1: string;
        line2: string;
        city: string;
        state: string;
        pincode: string;
    };
    public readonly legalLinks: {
        privacyPolicy: string;
        termsOfService: string;
        refundPolicy: string;
        aboutUs: string;
        contactUs: string;
    };

    constructor(props: FacilityConfigProps) {
        this.dateFormat = props.dateFormat;
        this.dateTimeFormat = props.dateTimeFormat;
        this.timeFormat = props.timeFormat;
        this.dateRangeFormat = props.dateRangeFormat;
        this.brandLogoName = props.brandLogoName;
        this.brandName = props.brandName;
        this.developerBrandingName = props.developerBrandingName;
        this.developerBrandingURL = props.developerBrandingURL;
        this.defaultContactEmail = props.defaultContactEmail;
        this.cookieConsentMode = props.cookieConsentMode;
        this.address = props.address;
        this.legalLinks = props.legalLinks;
    }


    static fromJson(json: JsonObject): FacilityConfig {
        return new FacilityConfig({
            dateFormat: String(json["dateFormat"]),
            dateTimeFormat: String(json["dateTimeFormat"]),
            timeFormat: String(json["timeFormat"]),
            dateRangeFormat: json["dateRangeFormat"] as {
                singleDay: string;
                sameYearStart: string;
                sameYearEnd: string;
                differentYearStart: string;
                differentYearEnd: string;
            },
            brandLogoName: String(json["brandLogoName"]),
            brandName: String(json["brandName"]),
            developerBrandingName: String(json["developerBrandingName"]),
            developerBrandingURL: String(json["developerBrandingURL"]),
            defaultContactEmail: String(json["defaultContactEmail"]),
            cookieConsentMode: String(json["cookieConsentMode"]),
            address: json["address"] as {
                line1: string;
                line2: string;
                city: string;
                state: string;
                pincode: string;
            },
            legalLinks: json["legalLinks"] as {
                privacyPolicy: string;
                termsOfService: string;
                refundPolicy: string;
                aboutUs: string;
                contactUs: string;
            },
        });
    }

    toJson(): JsonObject {
        return {
            dateFormat: this.dateFormat,
            dateTimeFormat: this.dateTimeFormat,
            timeFormat: this.timeFormat,
            dateRangeFormat: this.dateRangeFormat,
            brandLogoName: this.brandLogoName,
            brandName: this.brandName,
            developerBrandingName: this.developerBrandingName,
            developerBrandingURL: this.developerBrandingURL,
            defaultContactEmail: this.defaultContactEmail,
            cookieConsentMode: this.cookieConsentMode,
            address: this.address,
            legalLinks: this.legalLinks,
        };
    }
}