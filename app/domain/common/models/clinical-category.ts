/**
 * Code Review: COMPLETED
 */

import { z } from "zod";

export const ClinicalCategorySchema = z.object({
  clinicalCategoryId: z.string(),
  name: z.string(),
});

export type ClinicalCategory = z.infer<typeof ClinicalCategorySchema>;

export function parseClinicalCategory(json: unknown): ClinicalCategory {
  return ClinicalCategorySchema.parse(json);
}