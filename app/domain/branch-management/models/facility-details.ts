import type { JsonObject } from "@/core/types/json";
import z from "zod";

export const FacilityDetailsSchema = z.object({
    facilityId: z.string(),
    branchName: z.string(),
    branchType: z.string(),
    branchLogo: z.string().optional().nullable(),
    branchAddressLine1: z.string(),
    branchAddressLandmark: z.string().nullable(),
    branchCity: z.string(),
    branchState: z.string(),
    branchPincode: z.string(),
    branchCountry: z.string(),
    branchContactNumber: z.string(),
    branchEmail: z.string().nullable(),
    branchWebsite: z.string().nullable(),
    // teleconsultationPhone: z.string().nullable(),
});

export type FacilityDetails = z.infer<typeof FacilityDetailsSchema>;

export function parseFacilityDetails(json: JsonObject): FacilityDetails {
    return FacilityDetailsSchema.parse(json);
}