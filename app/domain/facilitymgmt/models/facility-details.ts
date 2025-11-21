import type { JsonObject } from "@/core/types/json";
import z from "zod";

export const FacilityDetailsSchema = z.object({
    facilityId: z.string(),
    facilityCode: z.string(),
    name: z.string(),
    type: z.string(),
    logoUrl: z.string().nullable(),
    addressLine1: z.string(),
    addressLandmark: z.string().nullable(),
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
    country: z.string(),
    phone: z.string(),
    website: z.string().nullable(),
    email: z.string().nullable(),
});

export type FacilityDetails = z.infer<typeof FacilityDetailsSchema>;

export function parseFacilityDetails(json: JsonObject): FacilityDetails {
    return FacilityDetailsSchema.parse(json);
}

export const FacilityTypeSchema = z.object({
    value: z.string(),
    label: z.string(),
});

export type FacilityType = z.infer<typeof FacilityTypeSchema>;

export function parseFacilityType(json: JsonObject): FacilityType {
    return FacilityTypeSchema.parse(json);
}