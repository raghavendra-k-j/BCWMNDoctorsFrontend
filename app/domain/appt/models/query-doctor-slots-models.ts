import { SearchablePagedReqSchema } from '@/domain/common/models/paged-req';
import { z } from 'zod';

export const QueryDoctorSlotsReqSchema = SearchablePagedReqSchema.extend({
    appointmentDate: z.date(),
    searchQuery: z.string().nullable(),
});

export type QueryDoctorSlotsReq = z.infer<typeof QueryDoctorSlotsReqSchema>;