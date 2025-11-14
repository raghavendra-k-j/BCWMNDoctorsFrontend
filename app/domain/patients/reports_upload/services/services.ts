// ----------------------------------------------------
// Report Upload Service
// ----------------------------------------------------
import type {
  ReportUploadRequest,
  ReportUploadResponse,
  UploadedReportFile,
} from "../models/model";

/**
 * Converts a File object from the browser into a DTO
 */
function convertFileToDTO(file: File): UploadedReportFile {
  return {
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
  };
}

/**
 * Prepare the final payload
 */
export function buildReportUploadPayload(
  appointmentId: number,
  rows: { reportType: string; files: File[] }[]
): ReportUploadRequest {
  return {
    appointmentId,
    uploadedBy: "patient", // optional: adjust when auth added
    rows: rows.map((row) => ({
      reportType: row.reportType,
      files: row.files.map(convertFileToDTO),
    })),
  };
}

/**
 * MOCK Upload API (replace when backend ready)
 *
 * This simulates a real backend POST call.
 */
export async function uploadReports(
  payload: ReportUploadRequest
): Promise<ReportUploadResponse> {
  console.log("📤 Sending upload payload to backend...");
  console.log(JSON.stringify(payload, null, 2));

  // Simulated delay
  await new Promise((res) => setTimeout(res, 900));

  // Mock API success response
  return {
    status: "success",
    message: "Reports uploaded successfully! (mock)",
    totalReports: payload.rows.length,
  };
}
