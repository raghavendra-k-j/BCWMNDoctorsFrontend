import { z } from "zod";
import { BranchType } from "./branch-type";

export const BranchDetailsSchema = z.object({
    branchId: z.coerce.string(),
    facilityId: z.coerce.string(),
    type: z.string().transform(val => BranchType.requireFromValue(val)),
    name: z.string(),
    logo: z.string().nullable(),
    addressLine1: z.string(),
    addressLandmark: z.string().nullable(),
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
    country: z.string(),
    contactNumber: z.string().nullable(),
    website: z.string().nullable(),
    email: z.string().nullable(),
    isActive: z.boolean(),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date().nullable(),
});

export type BranchDetails = z.infer<typeof BranchDetailsSchema>;