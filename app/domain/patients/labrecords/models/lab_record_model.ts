// domain/patients/labrecords/models/lab_record_model.ts
import { z } from "zod";

export const LabRecordSchema = z.object({
  id: z.number(),
  reportType: z.string(),
  reportName: z.string(),
  reportUrl: z.string(),
  reportDoneAt: z.string().transform(val => new Date(val)),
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
export type LabRecordListResponse = z.infer<typeof LabRecordListResponseSchema>;