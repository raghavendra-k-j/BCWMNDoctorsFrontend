// src/domain/patients/reports_upload/services/services.ts

import type {
  FileUploadResponse,
  PatientUploadedReportDTO,
  ReportUploadResponse,
  PatientUploadedReportResponse,
} from "../models/model";

const API_BASE_URL = "http://45.194.46.34:20040/dev/api/patient/patientuploadedreport";

/**
 * Fetch existing reports for an appointment
 */
export async function fetchPatientReportsByAppointment(
  appointmentId: string
): Promise<PatientUploadedReportResponse[]> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/patientuploadedreport/${appointmentId}`,
      {
        method: "GET",
        headers: {
          accept: "*/*",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Fetch reports failed: ${response.statusText}`);
    }

    const data: PatientUploadedReportResponse[] = await response.json();
    return data;
  } catch (error) {
    console.error("Fetch reports error:", error);
    throw error;
  }
}

/**
 * Step 1: Upload a single file to get the URL
 */
export async function uploadFileToServer(file: File): Promise<FileUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: "POST",
      body: formData,
      headers: {
        accept: "*/*",
      },
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    const data: FileUploadResponse = await response.json();
    return data;
  } catch (error) {
    console.error("File upload error:", error);
    throw error;
  }
}

/**
 * Step 2: Create patient uploaded reports
 */
export async function createPatientReports(
  reports: PatientUploadedReportDTO[]
): Promise<ReportUploadResponse> {
  try {
    const response = await fetch(API_BASE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        accept: "*/*",
      },
      body: JSON.stringify(reports),
    });

    if (!response.ok) {
      throw new Error(`Create reports failed: ${response.statusText}`);
    }

    return {
      status: "success",
      message: "Reports created successfully",
      totalReports: reports.length,
    };
  } catch (error) {
    console.error("Create reports error:", error);
    throw error;
  }
}

/**
 * Complete upload flow: Upload file + Create report
 */
export async function uploadReportComplete(
  file: File,
  reportData: {
    appointmentId: string;
    reportType: string;
    dateOfTest: string;
    facilityName: string;
    testSource: "internal" | "external";
    description?: string;
    branchId?: number;
    visitId?: number;
    doctorId?: number;
  }
): Promise<ReportUploadResponse> {
  try {
    console.log("📤 Uploading file to server...");
    const uploadResult = await uploadFileToServer(file);
    console.log("✅ File uploaded:", uploadResult);

    console.log("📝 Creating report record...");
    const reportDTO: PatientUploadedReportDTO = {
      appointmentId: reportData.appointmentId,
      reportType: reportData.reportType,
      reportUrl: uploadResult.url,
      reportDoneAt: new Date(reportData.dateOfTest).toISOString(),
      reportDoneLocation: reportData.testSource === "internal",
      reportDoneFacilityName: reportData.facilityName,
      description: reportData.description || "",
    };

    const createResult = await createPatientReports([reportDTO]);
    console.log("✅ Report created successfully");

    return createResult;
  } catch (error) {
    console.error("❌ Upload failed:", error);
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Upload failed",
    };
  }
}