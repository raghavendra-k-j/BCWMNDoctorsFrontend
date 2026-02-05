import { z } from "zod";

export const VisitHistoryFilterReqSchema = z.object({
    page: z.number().optional(),
    size: z.number().optional(),
    searchName: z.string().nullish(),
    visitCategory: z.string().nullish(),
    consultationMode: z.string().nullish(),
    sortBy: z.string().nullish(),
    sortDirection: z.string().nullish(),
    fromDate: z.string().nullish(),
    toDate: z.string().nullish(),
    menstrualStatus: z.string().nullish()
});
export type VisitHistoryFilterReq = z.infer<typeof VisitHistoryFilterReqSchema>;
