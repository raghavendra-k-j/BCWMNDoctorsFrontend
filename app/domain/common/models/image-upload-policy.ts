import { z } from "zod";

export const ImageUploadPolicySchema = z.object({
    maxFileSize: z.number(),
    supportedExtensions: z.array(z.string()),
    aspectRatio: z.string(),
});

export type ImageUploadPolicy = z.infer<typeof ImageUploadPolicySchema>;
