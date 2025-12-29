import { z } from "zod";
import { PhoneOtpChannel } from "./phone-otp-channel";
import { UserType } from "./user-type";
import { VerificationIntent } from "./verification-intent";

//#region Email Verification Config
export const EmailVerificationConfigSchema = z.object({
    codeLength: z.number(),
    enabled: z.boolean(),
    required: z.boolean(),
});

export type EmailVerificationConfig = z.infer<typeof EmailVerificationConfigSchema>;
//#endregion Email Verification Config


//#region Phone Verification Config
export const PhoneVerificationConfigSchema = z.object({
    phoneOtpChannels: z.array(z.string().transform((v) => PhoneOtpChannel.requireFromValue(v))),
    defaultPhoneOtpChannel: z.string().transform((v) => PhoneOtpChannel.requireFromValue(v)).nullish(),
    codeLength: z.number(),
    enabled: z.boolean(),
    required: z.boolean(),
});

export type PhoneVerificationConfig = z.infer<typeof PhoneVerificationConfigSchema>;
//#endregion



//#region InitVerificationReq
export const InitVerificationReqSchema = z.object({
    userType: z.instanceof(UserType).transform((v) => v.value),
    staffId: z.string().nullish(),
    patientId: z.string().nullish(),
    intent: z.enum(VerificationIntent),
    email: z.string().nullish(),
    phone: z.string().nullish(),
    phoneOtpChannel: z.instanceof(PhoneOtpChannel).transform((v) => v.value).nullish(),
});

export type InitVerificationReq = z.input<typeof InitVerificationReqSchema>;
//#endregion


//#region InitVerificationRes
export const InitVerificationResSchema = z.object({
    verificationId: z.coerce.string(),
    maskedEmail: z.string().nullish(),
    maskedPhone: z.string().nullish(),
    phoneOtpChannel: z.string().transform((v) => PhoneOtpChannel.requireFromValue(v))
});

export type InitVerificationRes = z.infer<typeof InitVerificationResSchema>;
//#endregion

//#region VerifyOtpReq
export const VerifyOtpReqSchema = z.object({
    verificationId: z.string(),
    code: z.string(),
});

export type VerifyOtpReq = z.input<typeof VerifyOtpReqSchema>;
//#endregion

//#region VerifyOtpRes
export const VerifyOtpResSchema = z.object({
    verificationId: z.coerce.string(),
});

export type VerifyOtpRes = z.infer<typeof VerifyOtpResSchema>;
//#endregion

//#region ResendVerificationOtpReq
export const ResendVerificationOtpReqSchema = z.object({
    verificationId: z.string(),
    newChannel: z.instanceof(PhoneOtpChannel).transform((v) => v.value).nullish(),
});

export type ResendVerificationOtpReq = z.input<typeof ResendVerificationOtpReqSchema>;
//#endregion
