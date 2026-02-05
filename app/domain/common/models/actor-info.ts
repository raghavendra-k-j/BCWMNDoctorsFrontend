import { z } from "zod";

export const ActorInfoSchema = z.object({
    id: z.coerce.string(),
    name: z.string()
});

export type ActorInfo = z.infer<typeof ActorInfoSchema>;