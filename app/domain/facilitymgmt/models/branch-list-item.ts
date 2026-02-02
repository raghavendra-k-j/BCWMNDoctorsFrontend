import { z } from "zod";
import { BranchType } from "./branch-type";

export const BranchListItemSchema = z.object({
    branchId: z.coerce.string(),
    facilityId: z.coerce.string(),
    type: z.string().transform(val => BranchType.requireFromValue(val)),
    name: z.string(),
    city: z.string(),
    contactNumber: z.string().nullable(),
    isActive: z.boolean(),
    createdAt: z.coerce.date(),
});

export type BranchListItem = z.infer<typeof BranchListItemSchema>;