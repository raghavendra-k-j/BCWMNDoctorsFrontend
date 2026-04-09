import { z } from "zod";
import { UserType } from "@/domain/common/models/user-type";
import { LoginRes } from "@/domain/common/models/login-res";
import { AccountSetupStepSchema } from "./account-setup-step";
import { OtpDeliveryChannelSchema } from "@/domain/common/models/otp-delivery-channel";
import { AccountSetupStateSchema } from "./account-setup-state";
import { parseLoginRes } from "@/domain/common/utils/current-user-helper";
import { AspectRatioSchema } from "@/domain/common/models/apect-ratio";


export const AccountSetupDataSchema = z.object({
    name: z.string(),
    setupCompleted: z.boolean(),
    userType: z.string().transform((val) => UserType.requireFromValue(val)),
    staffId: z.coerce.string().nullable().optional(),
    patientId: z.coerce.string().nullable().optional(),
    isTokenExpired: z.boolean().nullable().optional().transform(val => !!val),
    maskedEmail: z.string().nullable().optional(),
    maskedPhone: z.string().nullable().optional(),
    maskedWhatsApp: z.string().nullable().optional(),
});

export type AccountSetupData = z.infer<typeof AccountSetupDataSchema>;


export interface AccountSetupReq {
    accountSetupToken: {
        facilityId: number;
        token: string;
        emailToken: string | null;
    };
    password: string;
}

export interface AccountSetupRes {
    userType: string;
    staffLoginRes: LoginRes | null;
    patientLoginRes: LoginRes | null;
}

export const InitiateAccountSetupReqSchema = z.object({
    facilityId: z.string(),
    userType: z.string(),
    identifier: z.string(),
});
export type InitiateAccountSetupReq = z.infer<typeof InitiateAccountSetupReqSchema>;

export const InitiateAccountSetupVerificationReqSchema = z.object({
    accountSetupId: z.string(),
    currentStep: AccountSetupStepSchema,
    identifier: z.string().optional(),
    otpDeliveryChannel: OtpDeliveryChannelSchema.optional(),
});
export type InitiateAccountSetupVerificationReq = z.infer<typeof InitiateAccountSetupVerificationReqSchema>;

export const ResendAccountSetupOtpReqSchema = z.object({
    accountSetupId: z.string(),
    currentStep: AccountSetupStepSchema,
});
export type ResendAccountSetupOtpReq = z.infer<typeof ResendAccountSetupOtpReqSchema>;

export const VerifyAccountSetupOtpReqSchema = z.object({
    accountSetupId: z.string(),
    currentStep: AccountSetupStepSchema,
    otpCode: z.string(),
});
export type VerifyAccountSetupOtpReq = z.infer<typeof VerifyAccountSetupOtpReqSchema>;

export const SkipAccountSetupVerificationReqSchema = z.object({
    accountSetupId: z.string(),
    currentStep: AccountSetupStepSchema,
});
export type SkipAccountSetupVerificationReq = z.infer<typeof SkipAccountSetupVerificationReqSchema>;

export const SetAccountSetupPasswordReqSchema = z.object({
    password: z.string(),
});
export type SetAccountSetupPasswordReq = z.infer<typeof SetAccountSetupPasswordReqSchema>;

export const SetupDoctorProfileReqSchema = z.object({
    qualification: z.string(),
    speciality: z.string(),
    registrationNo: z.string(),
    careerStartDate: z.string(),
    registrationCertificate: typeof File !== "undefined" ? z.instanceof(File).nullable().optional() : z.any().nullable().optional(),
    digitalSignature: typeof File !== "undefined" ? z.instanceof(File).nullable().optional() : z.any().nullable().optional(),
});
export type SetupDoctorProfileReq = z.infer<typeof SetupDoctorProfileReqSchema>;

export const DoctorProfilePrefillResSchema = z.object({
    qualification: z.string().nullable(),
    speciality: z.string().nullable(),
    registrationNo: z.string().nullable(),
    careerStartDate: z.string().nullable(),
    yearsOfExperience: z.number().nullable(),
    registrationCertificateUrl: z.string().nullable(),
    digitalSignatureUrl: z.string().nullable(),
    qualificationMaxLength: z.number(),
    specialityMaxLength: z.number(),
    registrationNoMaxLength: z.number(),
    registrationCertificateMaxFileSizeInBytes: z.number(),
    registrationCertificateAllowedExtensions: z.array(z.string()),
    digitalSignatureMaxFileSizeInBytes: z.number(),
    digitalSignatureAllowedExtensions: z.array(z.string()),
    digitalSignatureAspectRatio: AspectRatioSchema,
});
export type DoctorProfilePrefillRes = z.infer<typeof DoctorProfilePrefillResSchema>;



export const AccountSetupStateResSchema = z.object({
    accountSetupState: AccountSetupStateSchema.nullable(),
    loginRes: z.any().nullable().transform((val) => val ? parseLoginRes(val) : null),
});
export type AccountSetupStateRes = z.infer<typeof AccountSetupStateResSchema>;
export const ACCOUNT_SETUP_ERROR_ALREADY_COMPLETED = "ACCOUNT_SETUP_ALREADY_COMPLETED";
export const ACCOUNT_SETUP_ERROR_TOKEN_EXPIRED = "ACCOUNT_SETUP_TOKEN_EXPIRED";
export const ACCOUNT_SETUP_ERROR_PAGE_INACTIVE = "ACCOUNT_SETUP_PAGE_INACTIVE";
export const ACCOUNT_SETUP_ERROR_OUTDATED = "ACCOUNT_SETUP_OUTDATED";
export const ACCOUNT_SETUP_ERROR_RATE_LIMITED = "ACCOUNT_SETUP_RATE_LIMITED";
export const ACCOUNT_SETUP_ERROR_RESEND_COOLDOWN = "ACCOUNT_SETUP_RESEND_COOLDOWN";
export const ACCOUNT_SETUP_ERROR_OTP_SESSION_EXPIRED = "ACCOUNT_SETUP_OTP_SESSION_EXPIRED";
