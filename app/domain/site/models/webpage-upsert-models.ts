import { z } from 'zod';

export const WebPageUpsertModelSchema = z.object({
    title: z.string().min(1).max(255),
    subtitle: z.string(),
    content: z.string(),
});

export type WebPageUpsertReq = z.infer<typeof WebPageUpsertModelSchema>;