import { SearchablePagedReqSchema } from "@/domain/common/models/paged-req";
import { SortCriteriaSchema } from "@/domain/common/models/sort-criteria";
import { z } from "zod";

export const QueryPatientsReqSchema = SearchablePagedReqSchema.extend({
  isActive: z.boolean().nullable(),
  hasRisks: z.boolean().nullable().optional(),
  minAge: z.number().nullable().optional(),
  maxAge: z.number().nullable().optional(),
  fromDate: z.string().nullable().optional(),

  toDate: z.string().nullable().optional(),
  sortCriteria: z.array(SortCriteriaSchema).nullable().optional(),
});

export type QueryPatientsReq = z.infer<typeof QueryPatientsReqSchema>;

