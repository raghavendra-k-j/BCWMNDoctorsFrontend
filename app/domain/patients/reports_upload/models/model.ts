import { z } from "zod";

/* ====================================================== 
   API Response from GET endpoint 
====================================================== */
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
  patientId: z.union([z.string(), z.number()]).nullable().transform(val => val?.toString() || null),
  visitId: z.number().nullable(),
  doctorId: z.number().nullable(),
  visitType: z.string().nullable(),
  reportType: z.string().nullable(),
  reportName: z.string().nullable(),
  reportUrl: z.string().nullable(),
  reportDoneAt: z.string()
    .nullable()
    .transform((val) => (val ? new Date(val) : null)),
  reportDoneLocation: z.string().nullable(),
  facilityName: z.string().nullable(),
  reportDoneFacilityName: z.string().nullable(),
  reviewedAt: z.string()
    .nullable()
    .transform((val) => (val ? new Date(val) : null)),
  description: z.string().nullable(),
  doctorComments: z.string().nullable(),
  reportOriginalName: z.string().nullable(), // ✅ ADDED
  tableName: z.string().optional(),
});

export const PatientUploadedReportsArraySchema = z.array(
  PatientUploadedReportResponseSchema
);

export type PatientUploadedReportResponse = z.infer<
  typeof PatientUploadedReportResponseSchema
>;

/* ====================================================== 
   File Upload Response 
====================================================== */
export const FileUploadResponseSchema = z.object({
  fileName: z.string(),
  filePath: z.string(),
  url: z.string(),
});

export type FileUploadResponse = z.infer<typeof FileUploadResponseSchema>;

/* ====================================================== 
   CREATE DTO 
====================================================== */
export const PatientUploadedReportDTOSchema = z.object({
  appointmentId: z.string(),
  visitType: z.string().optional(),
  reportType: z.string().optional().nullable(),
  reportName: z.string().optional().nullable(),
  reportUrl: z.string().optional().nullable(),
  reportOriginalName: z.string().optional().nullable(), // ✅ ADDED
  reportDoneAt: z.string().optional().nullable(),
  reportDoneLocation: z.string(),
  reportDoneFacilityName: z.string(),
  reviewedAt: z.string().optional().nullable(),
  description: z.string().optional().nullable(),

  patientId: z.string().optional(),
});

export type PatientUploadedReportDTO = z.infer<
  typeof PatientUploadedReportDTOSchema
>;

/* ====================================================== 
   UPDATE DTO 
====================================================== */
export const PatientUploadedReportUpdateDTOSchema = z.object({
  patientUploadedReportId: z.number(),
  appointmentId: z.number(),
  branchId: z.number().nullish(),
  patientId: z.string().nullish(),
  visitId: z.number().nullish(),
  doctorId: z.number().nullish(),
  visitType: z.string().nullable(),
  reportType: z.string().nullable(),
  reportName: z.string().nullish(),
  reportUrl: z.string().nullable(),
  reportOriginalName: z.string().nullish(), // ✅ ADDED
  reportDoneAt: z.string().nullable(),
  reportDoneLocation: z.string(),
  reportDoneFacilityName: z.string(),
  reviewedAt: z.string().nullable(),
  description: z.string().nullish(),
});

export type PatientUploadedReportUpdateDTO = z.infer<
  typeof PatientUploadedReportUpdateDTOSchema
>;

/* ====================================================== 
   Report Upload Response 
====================================================== */
export const ReportUploadResponseSchema = z.object({
  status: z.enum(["success", "error"]),
  message: z.string(),
  totalReports: z.number().optional(),
});

export type ReportUploadResponse = z.infer<typeof ReportUploadResponseSchema>;