import { z } from "zod";
import { AspectRatioSchema } from "./apect-ratio";

export const DoctorProfileSetupPolicySchema = z.object({
    registrationCertificateMaxFileSizeInBytes: z.number(),
    registrationCertificateAllowedExtensions: z.array(z.string()),
    registrationCertificateRequired: z.boolean(),
    digitalSignatureMaxFileSizeInBytes: z.number(),
    digitalSignatureAllowedExtensions: z.array(z.string()),
    digitalSignatureRequired: z.boolean(),
    digitalSignatureAspectRatio: AspectRatioSchema,
});

export type DoctorProfileSetupPolicy = z.infer<typeof DoctorProfileSetupPolicySchema>;

