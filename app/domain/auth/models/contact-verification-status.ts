import { z } from "zod";

export const ContactVerificationStatusSchema = z.object({
    emailVerificationEnabled: z.boolean(),
    emailVerificationRequired: z.boolean(),
    emailVerified: z.boolean(),
    phoneVerificationEnabled: z.boolean(),
    phoneVerificationRequired: z.boolean(),
    phoneVerified: z.boolean(),
});

export type ContactVerificationStatus = z.infer<typeof ContactVerificationStatusSchema>;
