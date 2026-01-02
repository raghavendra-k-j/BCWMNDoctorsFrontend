import {z} from "zod";


export const PastHistoryMasterItemOption = z.object({
    key: z.string(),
    label: z.string(),
})

export const PastHistoryMasterItemSchema = z.object({
    key: z.string(),
    label: z.string(),
    options: z.array(PastHistoryMasterItemOption)
});

export const PastHistoryMasterSchema = z.array(PastHistoryMasterItemSchema);
export type PastHistoryMaster = z.infer<typeof PastHistoryMasterSchema>;

export function parsePastHistoryMaster(data: unknown): PastHistoryMaster {
    return PastHistoryMasterSchema.parse(data);
}