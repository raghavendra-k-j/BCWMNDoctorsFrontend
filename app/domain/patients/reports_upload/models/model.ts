// src/domain/patients/reports_upload/models/model.ts

// ----------------------------------------
// API Response from GET endpoint
// ----------------------------------------
export interface PatientUploadedReportResponse {
  createdAt: string;
  updatedAt: string;
  createdBy: number;
  updatedBy: number;
  isActive: boolean;
  activatedAt: string;
  inactivatedAt: string | null;
  inactivatedReason: string | null;
  patientUploadedReportId: number;
  appointmentId: number;
  branchId: number;
  patientId: number | null;
  visitId: number | null;
  doctorId: number | null;
  visitType: string | null;
  reportType: string;
  reportUrl: string;
  reportDoneAt: string;
  reportDoneLocation: boolean;
  reportDoneFacilityName: string;
  reviewedAt: string | null;
  description: string;
  doctorComments: string | null;
  tableName: string;
}

// ----------------------------------------
// File Upload Response (from upload endpoint)
// ----------------------------------------
export interface FileUploadResponse {
  fileName: string;
  filePath: string;
  url: string;
}

// ----------------------------------------
// Patient Uploaded Report (for CREATE endpoint)
// ----------------------------------------
export interface PatientUploadedReportDTO {
  appointmentId: string;
  visitType?: string;
  reportType: string;
  reportUrl: string;
  reportDoneAt: string;
  reportDoneLocation: boolean;
  reportDoneFacilityName: string;
  reviewedAt?: string;
  description?: string;
}

// ----------------------------------------
// Report Upload Response
// ----------------------------------------
export interface ReportUploadResponse {
  status: "success" | "error";
  message: string;
  totalReports?: number;
}

// ----------------------------------------
// Legacy interfaces (kept for compatibility)
// ----------------------------------------
export interface UploadedReportFile {
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface ReportUploadRowDTO {
  reportType: string;
  files: UploadedReportFile[];
}

export interface ReportUploadRequest {
  appointmentId: string;
  uploadedBy: string;
  rows: ReportUploadRowDTO[];
}