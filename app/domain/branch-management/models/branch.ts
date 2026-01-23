import { z } from "zod";

export const BranchSchema = z.object({
    branchId: z.number(),
    branchName: z.string(),
    branchType: z.string().optional(),
    branchCity: z.string().optional(),
    isActive: z.boolean().optional(),
});

export type Branch = z.infer<typeof BranchSchema>;

export function parseBranch(json: unknown): Branch {
    return BranchSchema.parse(json);
}

export function parseBranches(json: unknown): Branch[] {
    return z.array(BranchSchema).parse(json);
}
