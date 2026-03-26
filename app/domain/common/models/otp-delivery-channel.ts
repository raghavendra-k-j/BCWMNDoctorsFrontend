import { z } from "zod";

export enum OtpDeliveryChannel {
    EMAIL = "EMAIL",
    SMS = "SMS",
    WHATSAPP = "WHATSAPP"
}

export const OtpDeliveryChannelSchema = z.enum(OtpDeliveryChannel);
