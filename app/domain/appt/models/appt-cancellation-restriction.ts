import { z } from 'zod';

export const ApptCancellationRestrictionCodeSchema = z.enum([
    'PATIENT_ONLY_BLOCK_AFTER_BOTH_JOINED',
]);

export type ApptCancellationRestrictionCode = z.infer<typeof ApptCancellationRestrictionCodeSchema>;

export const ApptCancellationRestrictionSchema = z.object({
    code: ApptCancellationRestrictionCodeSchema,
    message: z.string(),
});

export type ApptCancellationRestriction = z.infer<typeof ApptCancellationRestrictionSchema>;
