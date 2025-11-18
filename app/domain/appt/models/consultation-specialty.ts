import { z } from 'zod';

export const ConsultationSpecialtySchema = z.object({
    value: z.string(),
    label: z.string(),
});

export type ConsultationSpecialty = z.infer<typeof ConsultationSpecialtySchema>;