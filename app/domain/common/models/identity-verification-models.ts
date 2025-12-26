import { z } from "zod";
import { PhoneOtpChannel } from "./phone-otp-channel";
import { UserType } from "./user-type";


//#region VerificationIntent
export type VerificationIntent = "EMAIL_VERIFICATION" | "PHONE_VERIFICATION";
//#endregion


//#region InitVerificationReq
export const InitVerificationReqSchema = z.object({
    facilityId: z.number(),
    userType: z.instanceof(UserType).transform((v) => v.value),
    staffId: z.number().nullable(),
    patientId: z.number().nullable(),
    intent: z.string(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
    phoneOtpChannel: z.instanceof(PhoneOtpChannel).transform((v) => v.value).nullable(),
});

export type InitVerificationReq = z.input<typeof InitVerificationReqSchema>;
//#endregion


//#region VerifyOtpReq
export const VerifyOtpReqSchema = z.object({
    verificationId: z.string(),
    code: z.string(),
});

export type VerifyOtpReq = z.infer<typeof VerifyOtpReqSchema>;
//#endregion


//#region ResendVerificationOtpReq
export const ResendVerificationOtpReqSchema = z.object({
    verificationId: z.coerce.string(),
    newChannel: z.instanceof(PhoneOtpChannel).transform((v) => v.value).nullable(),
});

export type ResendVerificationOtpReq = z.input<typeof ResendVerificationOtpReqSchema>;
//#endregion


//#region InitVerificationRes
export const InitVerificationResSchema = z.object({
    verificationId: z.coerce.string(),
    maskedEmail: z.string().nullable(),
    maskedPhone: z.string().nullable(),
    phoneOtpChannel: z.string().nullable(),
});

export type InitVerificationRes = z.infer<typeof InitVerificationResSchema>;
//#endregion


//#region VerifyOtpRes
export const VerifyOtpResSchema = z.object({
    verificationId: z.coerce.string(),
});

export type VerifyOtpRes = z.infer<typeof VerifyOtpResSchema>;
//#endregion
