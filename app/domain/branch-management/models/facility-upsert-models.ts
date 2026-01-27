import { optionalString } from "@/core/schema/common";
import type { JsonObject } from "@/core/types/json";
import z from "zod";

export const FacilityUpdateReqSchema = z.object({
    branchName: z.string(),
    branchType: z.string(),
    branchAddressLine1: z.string(),
    branchAddressLandmark: optionalString,
    branchCity: z.string(),
    branchState: z.string(),
    branchPincode: z.string(),
    branchCountry: z.string(),
    branchContactNumber: z.string(),
    branchWebsite: optionalString,
    branchEmail: optionalString,
    facilityId: z.string(),

});

export type FacilityUpdateReq = z.infer<typeof FacilityUpdateReqSchema>;

export function parseFacilityUpdateReq(json: JsonObject): FacilityUpdateReq {
    return FacilityUpdateReqSchema.parse(json);
}