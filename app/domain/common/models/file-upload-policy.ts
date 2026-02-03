import { z } from "zod";

export const FileUploadPolicySchema = z.object({
    maxFileSize: z.number(),
    supportedExtensions: z.array(z.string()),
});

export type FileUploadPolicy = z.infer<typeof FileUploadPolicySchema>;
