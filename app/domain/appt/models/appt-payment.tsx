import { z } from 'zod';
import { TaxDetailsSchema } from '@/domain/payments/models/tax-details';

export const AppointmentPaymentSchema = z.object({
    subtotal: z.number(),
    taxDetails: TaxDetailsSchema,
    totalAmount: z.number(),
});

export type AppointmentPayment = z.infer<typeof AppointmentPaymentSchema>;