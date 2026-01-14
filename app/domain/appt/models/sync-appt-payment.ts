import { z } from 'zod';

export const SyncApptPaymentResSchema = z.object({
  success: z.boolean(),
});

export type SyncApptPaymentRes = z.infer<typeof SyncApptPaymentResSchema>;
