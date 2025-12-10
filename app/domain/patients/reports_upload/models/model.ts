// src/domain/patients/reports_upload/models/model.ts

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
  //patientId: string;
  visitType?: string;
  reportType: string;
  reportUrl: string;
  reportDoneAt: string; // ISO date string from dateOfTest
  reportDoneLocation: boolean; // true = Internal, false = External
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