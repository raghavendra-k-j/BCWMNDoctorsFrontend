import { z } from "zod";
import { FacilityType } from "./facility-type";

export const FacilityListItemSchema = z.object({
    facilityId: z.coerce.string(),
    name: z.string(),
    brandName: z.string(),
    type: z.string().transform(val => FacilityType.requireFromValue(val)),
    city: z.string(),
    contactNumber: z.string().nullable(),
    isActive: z.boolean(),
    createdAt: z.coerce.date(),
});

export type FacilityListItem = z.infer<typeof FacilityListItemSchema>;
