import { z } from "zod";

/**
 * Backend response item
 */
export const PatientUploadedReportSchema = z.object({
  id: z.number(),
  fileName: z.string().nullable().optional(),
  fileType: z.string().nullable().optional(),
  uploadDate: z.string().nullable().optional(),
  fileUrl: z.string().nullable().optional(),
  facilityName: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  reportOriginalName: z.string().nullable().optional(),
  reportDoneLocation: z.string().nullable().optional(),
  updatedDate: z.string().nullable().optional(),
  // Added fields based on API response
  reportType: z.string().nullable().optional(),
  createdDate: z.string().nullable().optional(),
  updatedBy: z.string().nullable().optional(),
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
  reportOriginalName: z.string(),
  reportUrl: z.string(),
  reportDoneAt: z.date(),
  updatedAt: z.date(),
  reportDoneFacilityName: z.string(),
  reportDoneLocation: z.string(),
  updatedBy: z.string(),
});

/**
 * Validates the backend response and transforms it to the UI model
 */
export const LabRecordListResponseSchema = z
  .object({
    content: z.array(PatientUploadedReportSchema),
    totalElements: z.number(),
    page: z.number(),
    size: z.number(),
    totalPages: z.number().optional(),
    last: z.boolean().optional(),
  })
  .transform((data) => ({
    content: data.content.map((item) => ({
      id: item.id,
      reportType: item.reportType || item.fileType || "Unknown",
      reportName: item.fileName || "Unknown",
      reportOriginalName: item.reportOriginalName || "-",
      reportUrl: item.fileUrl || "",
      reportDoneAt: item.uploadDate
        ? new Date(item.uploadDate)
        : item.createdDate
          ? new Date(item.createdDate)
          : new Date(),
      updatedAt: item.updatedDate ? new Date(item.updatedDate) : new Date(),
      reportDoneFacilityName: item.facilityName || "Unknown",
      reportDoneLocation: item.reportDoneLocation || "Unknown",
      updatedBy: item.updatedBy || "-",
    })),
    totalElements: data.totalElements,
    pageNumber: data.page,
    pageSize: data.size,
  }));

export type LabRecord = z.infer<typeof LabRecordSchema>;
export type LabRecordListResponse = z.infer<
  typeof LabRecordListResponseSchema
>;
