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


/* 
package sentia.aryamba.clinic_mgmt.modules.verification.models;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import sentia.aryamba.clinic_mgmt.constants.EntityConst;
import sentia.aryamba.clinic_mgmt.core.validations.TrimmedSize;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class EmailVerificationInitReq {

    @TrimmedSize(min = EntityConst.EMAIL_MIN_LEN, max = EntityConst.EMAIL_MAX_LEN)
    @Email
    private String email;

    @NotNull
    private VerificationIntent intent;
}
public class EmailVerificationInitRes {
    private String actionId;
    private String email;
    private LocalDateTime expiresAt;
    private LocalDateTime nextResendAt;
}

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class EmailOtpResendReq {

    @NotBlank
    private String actionId;
}

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class EmailOtpResendRes {
    private String actionId;
    private LocalDateTime nextResendAt;
}

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class EmailOtpVerifyRes {
    private String actionId;
    private Boolean success;
}

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class EmailOtpVerifyReq {

    @NotBlank
    private String actionId;

    @NotBlank
    private String otp;
}
*/


//#region Email Verification Data Models
export const EmailVerificationInitReqSchema = z.object({
    email: z.string(),
    intent: z.enum(VerificationIntent),
});
export type EmailVerificationInitReq = z.input<typeof EmailVerificationInitReqSchema>;


export const EmailVerificationInitResSchema = z.object({
    actionId: z.string(),
    email: z.string(),
    expiresAt: z.string().transform((v) => new Date(v)),
    nextResendAt: z.string().transform((v) => new Date(v)),
});
export type EmailVerificationInitRes = z.infer<typeof EmailVerificationInitResSchema>;


export const EmailOtpResendReqSchema = z.object({
    actionId: z.string(),
});
export type EmailOtpResendReq = z.input<typeof EmailOtpResendReqSchema>;


export const EmailOtpResendResSchema = z.object({
    actionId: z.string(),
    nextResendAt: z.string().transform((v) => new Date(v)),
});
export type EmailOtpResendRes = z.infer<typeof EmailOtpResendResSchema>;


export const EmailOtpVerifyReqSchema = z.object({
    actionId: z.string(),
    otp: z.string(),
});
export type EmailOtpVerifyReq = z.input<typeof EmailOtpVerifyReqSchema>;


export const EmailOtpVerifyResSchema = z.object({
    actionId: z.string(),
    success: z.boolean(),
});
export type EmailOtpVerifyRes = z.infer<typeof EmailOtpVerifyResSchema>;
//#endregion
