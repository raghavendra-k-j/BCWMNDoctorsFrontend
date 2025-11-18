import { SearchablePagedReqSchema } from '@/domain/common/models/paged-req';
import { SortCriteriaSchema } from '@/domain/common/models/sort-criteria';
import { z } from 'zod';


export const QueryApptsReqSchema = SearchablePagedReqSchema.extend({
    sort: z.array(SortCriteriaSchema).optional(),
    doctorId: z.string().nullable().optional(),
    patientId: z.string().nullable().optional(),
    statuses: z.array(z.string()).optional(),
    paymentStatuses: z.array(z.string()).optional(),
    slotStartsAt: z.date().optional(),
    slotEndsAt: z.date().optional(),
});

export type QueryApptsReq = z.infer<typeof QueryApptsReqSchema>;