import type { JsonObject } from "@/core/types/json";
import { z } from "zod";
import { ConsentDocumentSchema } from "./consent-document";
import { DoctorProfileSetupPolicySchema } from "./doctor-profile-setup-policy";
import { EmailVerificationPolicySchema, PhoneVerificationPolicySchema } from "./verification-policy";



export const AccountSetupPolicySchema = z.object({
    consentDocument: ConsentDocumentSchema,
    emailVerification: EmailVerificationPolicySchema,
    phoneVerification: PhoneVerificationPolicySchema,
    doctorProfileSetup: DoctorProfileSetupPolicySchema.nullable(),
});

export type AccountSetupPolicy = z.infer<typeof AccountSetupPolicySchema>;
export function parseAccountSetupPolicy(json: JsonObject): AccountSetupPolicy {
    return AccountSetupPolicySchema.parse(json);
}