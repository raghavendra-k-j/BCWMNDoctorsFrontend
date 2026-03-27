import { z } from "zod";
import { OtpDeliveryChannelSchema } from "@/domain/common/models/otp-delivery-channel";

export const OtpSessionDataSchema = z.object({
    otpSessionId: z.string(),
    otpDeliveryChannel: OtpDeliveryChannelSchema,
    nextResendAt: z.coerce.date(),
    expiryMinutes: z.number()
});

export type OtpSessionData = z.infer<typeof OtpSessionDataSchema>;
