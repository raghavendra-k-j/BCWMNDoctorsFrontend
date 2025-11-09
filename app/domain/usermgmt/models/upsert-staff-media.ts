import { z } from "zod";

const BaseUploadStaffFileSchema = z.object({
    staffId: z.bigint(),
    file: z.instanceof(File).nullable(),
});

export const UploadStaffPictureReqSchema = BaseUploadStaffFileSchema;
export type UploadStaffPictureReq = z.infer<typeof UploadStaffPictureReqSchema>;

export const UploadStaffSignatureReqSchema = BaseUploadStaffFileSchema;
export type UploadStaffSignatureReq = z.infer<typeof UploadStaffSignatureReqSchema>;

export const UploadStaffRegistrationCertificateReqSchema = BaseUploadStaffFileSchema;
export type UploadStaffRegistrationCertificateReq = z.infer<typeof UploadStaffRegistrationCertificateReqSchema>;