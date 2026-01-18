import type { JsonObject } from "@/core/types/json";
import z from "zod";

export const FacilityTypeSchema = z.object({
    value: z.string(),
    label: z.string(),
});

export type FacilityType = z.infer<typeof FacilityTypeSchema>;

export function parseFacilityType(json: JsonObject): FacilityType {
    return FacilityTypeSchema.parse(json);
}