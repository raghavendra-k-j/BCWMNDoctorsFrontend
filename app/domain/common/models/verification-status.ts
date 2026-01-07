import {z} from "zod";

export const PhoneVerificationStatusSchema = z.object({
    phone: z.string().nullable(),
    isVerified: z.boolean(),
    isSkipped: z.boolean(),
});

export type PhoneVerificationStatus = z.infer<typeof PhoneVerificationStatusSchema>;

export const EmailVerificationStatusSchema = z.object({
    email: z.string().nullable(),
    isVerified: z.boolean(),
    isSkipped: z.boolean(),
});

export type EmailVerificationStatus = z.infer<typeof EmailVerificationStatusSchema>;