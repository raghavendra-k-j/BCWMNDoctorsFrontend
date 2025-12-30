import { z } from "zod";

export const DoctorProfileSetupPolicySchema = z.object({
    enabled: z.boolean(),
    required: z.boolean(),
    registrationCertificateRequired: z.boolean(),
    registrationCertificateMaxFileSizeInBytes: z.number(),
    registrationCertificateAllowedExtensions: z.array(z.string()),
    digitalSignatureRequired: z.boolean(),
    digitalSignatureAllowedExtensions: z.array(z.string()),
    digitalSignatureMaxFileSizeInBytes: z.number(),
});

export type DoctorProfileSetupPolicy = z.infer<typeof DoctorProfileSetupPolicySchema>;
