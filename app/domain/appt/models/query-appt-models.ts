import { PagedReqSchema } from '@/domain/common/models/paged-req';
import { SortCriteriaSchema } from '@/domain/common/models/sort-criteria';
import { z } from 'zod';
import { ApptPaymentStatus } from './appt-payment-status';
import { ApptStatus } from './appt-status';


const ApptStatusSchema = z.string()
    .transform(val => ApptStatus.requireFromValue(val))
    .or(z.instanceof(ApptStatus));

const ApptPaymentStatusSchema = z.string()
    .transform(val => ApptPaymentStatus.requireFromValue(val))
    .or(z.instanceof(ApptPaymentStatus));

export const QueryApptsReqSchema = PagedReqSchema.extend({
    searchQuery: z.string().optional(),
    sort: z.array(SortCriteriaSchema).optional(),
    doctorId: z.number().optional(),
    patientId: z.number().optional(),
    statuses: z.array(ApptStatusSchema).optional(),
    paymentStatuses: z.array(ApptPaymentStatusSchema).optional(),
    slotStartsAt: z.iso.datetime().optional(),
    slotEndsAt: z.iso.datetime().optional(),
});

export type QueryApptsReq = z.infer<typeof QueryApptsReqSchema>;