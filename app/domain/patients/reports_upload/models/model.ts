// ----------------------------------------
// Report Upload Data Models
// ----------------------------------------

export interface UploadedReportFile {
  fileName: string;
  fileSize: number;     // bytes
  mimeType: string;
}

export interface ReportUploadRowDTO {
  reportType: string;   // "test" | "scan"
  files: UploadedReportFile[];
}

/**
 * Complete payload the frontend will send to the backend
 */
export interface ReportUploadRequest {
  appointmentId: number;
  uploadedBy: string; // optional (patient or user id, if needed)
  rows: ReportUploadRowDTO[];
}

/**
 * Backend expected response after upload
 */
export interface ReportUploadResponse {
  status: "success" | "error";
  message: string;
  totalReports?: number;
}
