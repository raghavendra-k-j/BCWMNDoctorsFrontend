import {z} from "zod";

export const PhoneVerificationStatusSchema = z.object({
    phone: z.string().nullable(),
    isVerified: z.boolean(),
    isSkipped: z.boolean(),
    skippedAt: z.string().nullable().transform((val) => val ? new Date(val) : null),
});

export type PhoneVerificationStatus = z.infer<typeof PhoneVerificationStatusSchema>;

export const EmailVerificationStatusSchema = z.object({
    email: z.string().nullable(),
    isVerified: z.boolean(),
    isSkipped: z.boolean(),
    skippedAt: z.string().nullable().transform((val) => val ? new Date(val) : null),
});

export type EmailVerificationStatus = z.infer<typeof EmailVerificationStatusSchema>;
