import { z } from "zod";
import { FileUploadPolicySchema } from "./file-upload-policy";

export const ImageUploadPolicySchema = FileUploadPolicySchema.extend({
    aspectRatio: z.string().nullable(),
});

export type ImageUploadPolicy = z.infer<typeof ImageUploadPolicySchema>;
