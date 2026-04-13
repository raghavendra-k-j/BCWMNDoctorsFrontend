import { z } from "zod";
import type { JsonObject } from "@/core/types/json";

const dateRangeFormatSchema = z.object({
    singleDay: z.string(),
    sameYearStart: z.string(),
    sameYearEnd: z.string(),
    differentYearStart: z.string(),
    differentYearEnd: z.string(),
});

const addressSchema = z.object({
    line1: z.string(),
    line2: z.string(),
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
});

const legalLinksSchema = z.object({
    privacyPolicy: z.string(),
    termsOfService: z.string(),
    refundPolicy: z.string(),
    aboutUs: z.string(),
    contactUs: z.string(),
});

export const facilityConfigSchema = z.object({
    dateFormat: z.string(),
    dateTimeFormat: z.string(),
    timeFormat: z.string(),
    dateRangeFormat: dateRangeFormatSchema,
    facilityName: z.string(),
    logo: z.string().nullable(),
    printableName: z.string().nullable(),
    brandName: z.string(),
    developerBrandingName: z.string(),
    developerBrandingURL: z.string(),
    defaultContactEmail: z.string(),
    address: addressSchema,
    legalLinks: legalLinksSchema,
});

export type FacilityConfig = z.infer<typeof facilityConfigSchema>;

export const parseFacilityConfig = (json: JsonObject): FacilityConfig => {
    return facilityConfigSchema.parse(json);
};
