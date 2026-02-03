// domain/patients/labrecords/models/lab_record_model.ts
import { z } from "zod";

/**
 * Backend response item
 */
export const PatientUploadedReportSchema = z.object({
  id: z.number(),
  fileName: z.string().nullable(),
  fileType: z.string().nullable(),
  uploadDate: z.string(),
  fileUrl: z.string(),
  facilityName: z.string().nullable(),
  description: z.string().nullable(),
  reportOriginalName: z.string().nullable(),
  reportDoneLocation: z.string().nullable(),
  updatedDate: z.string().optional(),
});

export type PatientUploadedReport = z.infer<
  typeof PatientUploadedReportSchema
>;

/**
 * UI Lab Record model
 */
export const LabRecordSchema = z.object({
  id: z.number(),
  reportType: z.string(),
  reportName: z.string(),
  reportUrl: z.string(),
  reportDoneAt: z.date(),
  updatedAt: z.date(),
  reportDoneFacilityName: z.string(),
  reportDoneLocation: z.enum(["Internal", "External"]),
});

export const LabRecordListResponseSchema = z.object({
  content: z.array(LabRecordSchema),
  totalElements: z.number(),
  pageNumber: z.number(),
  pageSize: z.number(),
});

export type LabRecord = z.infer<typeof LabRecordSchema>;
export type LabRecordListResponse = z.infer<
  typeof LabRecordListResponseSchema
>;
