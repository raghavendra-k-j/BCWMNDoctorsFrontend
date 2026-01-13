import { z } from "zod";

// Schema for patient uploaded report
export const PatientUploadedReportSchema = z.object({
  id: z.number(),
  fileName: z.string().nullable().optional(),
  fileType: z.string().nullable().optional(),
  uploadDate: z.string().nullable().optional(),
  fileUrl: z.string().nullable().optional(),
  facilityName: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  reportType: z.string().nullable().optional(),
  reportDoneLocation: z.string().nullable().optional(),
  reportOriginalName: z.string().nullable().optional(),
});

export type PatientUploadedReport = z.infer<typeof PatientUploadedReportSchema>;

// Array schema for list of reports
export const PatientUploadedReportsSchema = z.array(PatientUploadedReportSchema);
