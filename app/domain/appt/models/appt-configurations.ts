import { z } from "zod";

/* 
Configurations required for common appointment operations
*/

export const ApptConfigurationsSchema = z.object({
    bookingDateLimit: z.string().transform((v) => new Date(v)),
    patientRescheduleMinLeadTimeMinutes: z.number(),
    staffRescheduleMinLeadTimeMinutes: z.number(),
    patientCancellationMinLeadTimeMinutes: z.number(),
    staffCancellationMinLeadTimeMinutes: z.number(),
});

export type ApptConfigurations = z.infer<typeof ApptConfigurationsSchema>;



