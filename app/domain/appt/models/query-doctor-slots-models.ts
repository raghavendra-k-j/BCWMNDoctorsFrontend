import { formatLocalDateTimeIso } from '@/core/utils/date-fmt';
import { SearchablePagedReqSchema } from '@/domain/common/models/paged-req';
import { z } from 'zod';

export const QueryDoctorSlotsReqSchema = SearchablePagedReqSchema.extend({
    startsAt: z.date().transform(formatLocalDateTimeIso),
    endsAt: z.date().transform(formatLocalDateTimeIso),
    isReschedule: z.boolean().nullish(),
});

export type QueryDoctorSlotsReq = z.input<typeof QueryDoctorSlotsReqSchema>;
