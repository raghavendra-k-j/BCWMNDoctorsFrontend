import { z } from "zod";

export const MedicalHistoryUpsertPolicySchema = z.object({
    textValueMaxLength: z.number(),
    sinceMaxLength: z.number(),
    notesMaxLength: z.number(),
    planOfManagementMaxLength: z.number(),
});
export type MedicalHistoryUpsertPolicy = z.infer<typeof MedicalHistoryUpsertPolicySchema>;
