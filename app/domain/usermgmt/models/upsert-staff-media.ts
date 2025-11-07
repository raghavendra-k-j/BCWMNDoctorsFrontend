import { z } from "zod";

export const UploadStaffPictureReqSchema = z.object({
    staffId: z.number(),
    file: z.instanceof(Blob).nullable(),
});

export type UploadStaffPictureReq = z.infer<typeof UploadStaffPictureReqSchema>;

export const UploadStaffSignatureReqSchema = z.object({
    staffId: z.number(),
    file: z.instanceof(Blob).nullable(),
});

export type UploadStaffSignatureReq = z.infer<typeof UploadStaffSignatureReqSchema>;

export const UploadStaffRegistrationCertificateReqSchema = z.object({
    staffId: z.number(),
    file: z.instanceof(Blob).nullable(),
});

export type UploadStaffRegistrationCertificateReq = z.infer<typeof UploadStaffRegistrationCertificateReqSchema>;