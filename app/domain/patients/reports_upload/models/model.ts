// src/domain/patients/reports_upload/models/model.ts
import { z } from "zod";

// API Response from GET endpoint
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
  reportType: z.string().nullable(),       // Nullable now
  reportUrl: z.string().nullable(),        // Nullable now
  reportDoneAt: z.string()
    .nullable()
    .transform((val) => (val ? new Date(val) : null)), // Nullable date
  reportDoneLocation: z.string(),
  //reportDoneFacilityName: z.string(),
  facilityName: z.string(),  // Renamed field
  reviewedAt: z.string()
    .nullable()
    .transform((val) => (val ? new Date(val) : null)),
  description: z.string().nullable(),      // Nullable now
  doctorComments: z.string().nullable(),
  tableName: z.string(),
});

export const PatientUploadedReportsArraySchema = z.array(
  PatientUploadedReportResponseSchema
);

export type PatientUploadedReportResponse = z.infer<
  typeof PatientUploadedReportResponseSchema
>;

// File Upload Response
export const FileUploadResponseSchema = z.object({
  fileName: z.string(),
  filePath: z.string(),
  url: z.string(),
});
export type FileUploadResponse = z.infer<typeof FileUploadResponseSchema>;

// Patient Uploaded Report (for CREATE endpoint)
export const PatientUploadedReportDTOSchema = z.object({
  appointmentId: z.string(),
  visitType: z.string().optional(),
  reportType: z.string().optional().nullable(),
  reportUrl: z.string().optional().nullable(),
  reportDoneAt: z.string().optional().nullable(),
  reportDoneLocation: z.string(),
  reportDoneFacilityName: z.string(),
  reviewedAt: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  branchId: z.number(),
});
export type PatientUploadedReportDTO = z.infer<
  typeof PatientUploadedReportDTOSchema
>;

// Patient Uploaded Report Update DTO (for UPDATE endpoint)
export const PatientUploadedReportUpdateDTOSchema = z.object({
  patientUploadedReportId: z.number(),
  appointmentId: z.number(),
  branchId: z.number().nullish(),
  patientId: z.number().nullish(),
  visitId: z.number().nullish(),
  doctorId: z.number().nullish(),
  visitType: z.string().nullable(),
  reportType: z.string().nullable(),
  reportUrl: z.string().nullable(),
  reportDoneAt: z.string().nullable(),
  reportDoneLocation: z.string(),
  reportDoneFacilityName: z.string(),
  reviewedAt: z.string().nullable(),
  description: z.string().nullish(),
  doctorComments: z.string().nullable(),
});
export type PatientUploadedReportUpdateDTO = z.infer<
  typeof PatientUploadedReportUpdateDTOSchema
>;

// Report Upload Response
export const ReportUploadResponseSchema = z.object({
  status: z.enum(["success", "error"]),
  message: z.string(),
  totalReports: z.number().optional(),
});
export type ReportUploadResponse = z.infer<typeof ReportUploadResponseSchema>;

// Legacy interfaces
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
