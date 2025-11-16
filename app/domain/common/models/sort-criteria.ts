import { z } from 'zod';

export const SortDirection = z.enum(['ASC', 'DESC']);

export const SortCriteriaSchema = z.object({
  field: z.string(),
  direction: SortDirection.default('ASC'),
});

export type SortCriteria = z.infer<typeof SortCriteriaSchema>;
export type SortDirection = z.infer<typeof SortDirection>;
