import { z } from "zod";
import { FacilityType } from "./facility-type";

export const FacilityDetailsSchema = z.object({
    facilityId: z.coerce.string(),
    name: z.string(),
    brandName: z.string(),
    type: z.string().transform(val => FacilityType.requireFromValue(val)),
    logo: z.string().nullable(),
    abbrevation: z.string().nullable(),
    printableName: z.string().nullable(),
    addressLine1: z.string(),
    addressLandmark: z.string().nullable(),
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
    country: z.string(),
    contactNumber: z.string().nullable(),
    website: z.string().nullable(),
    email: z.string().nullable(),
    teleconsultationPhone: z.string().nullable(),
    adminEmail: z.string().nullable().optional(),
    adminPhone: z.string().nullable().optional(),
    isActive: z.boolean(),
    inactivatedReason: z.string().nullable().optional(),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date().nullable(),
});

export type FacilityDetails = z.infer<typeof FacilityDetailsSchema>;