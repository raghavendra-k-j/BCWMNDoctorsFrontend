import { z } from 'zod';

export const GenerateSlotsReqSchema = z.object({
    doctorId: z.string().optional(),
    date: z.date(),
});

export type GenerateSlotsReq = z.infer<typeof GenerateSlotsReqSchema>;
