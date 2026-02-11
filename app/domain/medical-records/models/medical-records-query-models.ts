import { z } from "zod";
import { PagedReqSchema } from "@/domain/common/models/paged-req";

export const MedicalRecordListItemSchema = z.object({
  medicalRecordId: z.coerce.string(),
  apptId: z.coerce.string().nullable(),
  reportDoneAt: z.coerce.date(),
  reportDoneLocation: z.string().nullable(),
  reportDoneFacilityName: z.string().nullable(),
  reportType: z.string(),
  reportOriginalName: z.string(),
  relativeUrl: z.string(),
  createdAt: z.coerce.date(),
});

export type MedicalRecordListItem = z.infer<typeof MedicalRecordListItemSchema>;

export const MedicalRecordQueryReqSchema = PagedReqSchema.extend({
  patientId: z.string().optional(),
  apptId: z.string().optional()
});

export type MedicalRecordQueryReq = z.infer<typeof MedicalRecordQueryReqSchema>;
