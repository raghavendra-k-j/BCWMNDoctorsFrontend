// src/domain/patients/reports_upload/models/model.ts
import { z } from "zod";

// ----------------------------------------
// API Response from GET endpoint
// ----------------------------------------
export const PatientUploadedReportResponseSchema = z.object({
  createdAt: z.string().transform((val) => new Date(val)),
  updatedAt: z.string().transform((val) => new Date(val)),
  createdBy: z.number(),
  updatedBy: z.number(),
  isActive: z.boolean(),
  activatedAt: z.string().transform((val) => new Date(val)),
  inactivatedAt: z.string().nullable(),
  inactivatedReason: z.string().nullable(),
  patientUploadedReportId: z.number(),
  appointmentId: z.number(),
  branchId: z.number(),
  patientId: z.number().nullable(),
  visitId: z.number().nullable(),
  doctorId: z.number().nullable(),
  visitType: z.string().nullable(),
  reportType: z.string(),
  reportUrl: z.string(),
  reportDoneAt: z.string().transform((val) => new Date(val)),

  // backend returns boolean for reportDoneLocation
  //reportDoneLocation: z.boolean(),
reportDoneLocation: z.string(),

  reportDoneFacilityName: z.string(),

  // convert to Date | null when present
  reviewedAt: z
    .string()
    .nullable()
    .transform((val) => (val ? new Date(val) : null)),

  description: z.string(),
  doctorComments: z.string().nullable(),
  tableName: z.string(),
});

export const PatientUploadedReportsArraySchema = z.array(
  PatientUploadedReportResponseSchema
);

export type PatientUploadedReportResponse = z.infer<
  typeof PatientUploadedReportResponseSchema
>;

// ----------------------------------------
// File Upload Response (from upload endpoint)
// ----------------------------------------
export const FileUploadResponseSchema = z.object({
  fileName: z.string(),
  filePath: z.string(),
  url: z.string(),
});
export type FileUploadResponse = z.infer<typeof FileUploadResponseSchema>;

// ----------------------------------------
// Patient Uploaded Report (for CREATE endpoint)
// ----------------------------------------
export const PatientUploadedReportDTOSchema = z.object({
  appointmentId: z.string(),
  visitType: z.string().optional(),
  reportType: z.string(),
  reportUrl: z.string(),
  reportDoneAt: z.string(),
  // DTO uses string for location ("internal" | "external")
  reportDoneLocation: z.string(),
  reportDoneFacilityName: z.string(),
  reviewedAt: z.string().optional(),
  description: z.string().optional(),
});
export type PatientUploadedReportDTO = z.infer<
  typeof PatientUploadedReportDTOSchema
>;

// ----------------------------------------
// Report Upload Response
// ----------------------------------------
export const ReportUploadResponseSchema = z.object({
  status: z.enum(["success", "error"]),
  message: z.string(),
  totalReports: z.number().optional(),
});
export type ReportUploadResponse = z.infer<typeof ReportUploadResponseSchema>;

// ----------------------------------------
// Legacy interfaces (kept for compatibility)
// ----------------------------------------
export const UploadedReportFileSchema = z.object({
  fileName: z.string(),
  fileSize: z.number(),
  mimeType: z.string(),
});
export type UploadedReportFile = z.infer<typeof UploadedReportFileSchema>;

export const ReportUploadRowDTOSchema = z.object({
  reportType: z.string(),
  files: z.array(UploadedReportFileSchema),
});
export type ReportUploadRowDTO = z.infer<typeof ReportUploadRowDTOSchema>;

export const ReportUploadRequestSchema = z.object({
  appointmentId: z.string(),
  uploadedBy: z.string(),
  rows: z.array(ReportUploadRowDTOSchema),
});
export type ReportUploadRequest = z.infer<typeof ReportUploadRequestSchema>;
