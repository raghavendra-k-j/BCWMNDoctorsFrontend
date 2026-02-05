import { z } from "zod";

export const DiagnosisConditionSchema = z.object({
    conditionId: z.number(),
    categoryName: z.string(),
    conditionName: z.string(),
    type: z.string(),
    applicableFor: z.string()
});

export type DiagnosisCondition = z.infer<typeof DiagnosisConditionSchema>;

export const DiagnosisSearchResponseSchema = z.array(DiagnosisConditionSchema);
export type DiagnosisSearchResponse = z.infer<typeof DiagnosisSearchResponseSchema>;
