import { z } from "zod";
import { UserType } from "./user-type";

export const BaseOnboardingContextSchema = z.object({
    isInitPasswordChanged: z.boolean(),
    isTacAccepted: z.boolean(),
    isPhoneVerificationEnabled: z.boolean(),
    isPhoneVerificationRequired: z.boolean(),
    isPhoneVerified: z.boolean().nullable(),
    isEmailVerificationEnabled: z.boolean(),
    isEmailVerificationRequired: z.boolean(),
    isEmailVerified: z.boolean().nullable(),
});

const StaffSchemaRaw = z.object({
    userType: z.literal(UserType.STAFF.value),
    staffId: z.number(),
    isProfessionInfoRequired: z.boolean(),
    isRegistrationCertificateRequired: z.boolean(),
    isDigitalSignatureRequired: z.boolean(),
    baseOnboardingContext: BaseOnboardingContextSchema,
});

const PatientSchemaRaw = z.object({
    userType: z.literal(UserType.PATIENT.value),
    patientId: z.number(),
    baseOnboardingContext: BaseOnboardingContextSchema,
});

export const OnboardingContextSchema = z.discriminatedUnion("userType", [
    StaffSchemaRaw,
    PatientSchemaRaw,
]).transform((data) => ({
    ...data,
    userType: UserType.requireFromValue(data.userType),
}));

export type OnboardingContext = z.infer<typeof OnboardingContextSchema>;