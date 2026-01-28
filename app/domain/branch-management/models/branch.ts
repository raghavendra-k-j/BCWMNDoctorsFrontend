import { z } from "zod";

export const BranchSchema = z.object({
    branchId: z.number(),
    facilityId: z.number().optional(),
    branchName: z.string(),
    branchType: z.string().optional(),
    branchContactNumber: z.string().optional(),
    branchCity: z.string().optional(),
    isActive: z.boolean().optional(),
    branchLogo: z.string().optional().nullable(),
});

export type Branch = z.infer<typeof BranchSchema>;

export function parseBranch(json: unknown): Branch {
    return BranchSchema.parse(json);
}

export function parseBranches(json: unknown): Branch[] {
    return z.array(BranchSchema).parse(json);
}
