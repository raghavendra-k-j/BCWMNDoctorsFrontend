import { optionalString } from "@/core/schema/common";
import type { JsonObject } from "@/core/types/json";
import z from "zod";

export const FacilityUpdateReqSchema = z.object({
    name: z.string(),
    type: z.string(),
    addressLine1: z.string(),
    addressLandmark: optionalString,
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
    country: z.string(),
    phone: z.string(),
    website: optionalString,
    teleconsultationPhone: optionalString,
    email: optionalString,
});

export type FacilityUpdateReq = z.infer<typeof FacilityUpdateReqSchema>;

export function parseFacilityUpdateReq(json: JsonObject): FacilityUpdateReq {
    return FacilityUpdateReqSchema.parse(json);
}