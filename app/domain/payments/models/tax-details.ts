import { z } from 'zod';


export const TaxItemSchema = z.object({
    code: z.string(),
    label: z.string(),
    amount: z.number(),
    percentage: z.number(),
});

export type TaxItem = z.infer<typeof TaxItemSchema>;

export const TaxDetailsSchema = z.object({
    label: z.string(),
    percentage: z.number(),
    taxItems: z.array(TaxItemSchema),
});

export type TaxDetails = z.infer<typeof TaxDetailsSchema>;
