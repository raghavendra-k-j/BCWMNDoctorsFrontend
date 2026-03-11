import { z } from 'zod';

export const WebPageUpsertModelSchema = z.object({
    title: z.string().min(1).max(255),
    subtitle: z.string(),
    content: z.string(),
    webpageType: z.enum(['PAGE', 'URL']).optional(),
});

export type WebPageUpsertReq = z.infer<typeof WebPageUpsertModelSchema>;