import { z } from "zod";
import { UserTypeSchema } from "./user-type";

export const ActorInfoSchema = z.object({
    id: z.coerce.string(),
    name: z.string(),
    userType: UserTypeSchema,
});

export type ActorInfo = z.infer<typeof ActorInfoSchema>;