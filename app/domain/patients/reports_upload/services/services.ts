// src/domain/patients/reports_upload/services/services.ts
import type { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";


import type {
  FileUploadResponse,
  PatientUploadedReportDTO,
  ReportUploadResponse,
  PatientUploadedReportResponse,
} from "../models/model";

import {
  FileUploadResponseSchema,
  ReportUploadResponseSchema,
  PatientUploadedReportsArraySchema,
} from "../models/model";

/**
 * Base URL for patient uploaded report endpoints.
 * If you want to change base URL, do it here.
 */
const API_BASE_URL = "http://45.194.46.34:20040/dev/api/patient/patientuploadedreport";

/**
 * Fetch existing reports for an appointment
 * Returns ResEither<AppError, PatientUploadedReportResponse[]>
 */
export async function fetchPatientReportsByAppointment(
  appointmentId: string
): Promise<ResEither<AppError, PatientUploadedReportResponse[]>> {
  try {
    const response = await api.client.get(`${API_BASE_URL}/patientuploadedreport/${appointmentId}`);
    const raw = response.data;
    // parse via zod (if parsing fails, throw)
    const parsed = PatientUploadedReportsArraySchema.parse(raw);
    return ResEither.data(parsed);
  } catch (error) {
    const appError = (error as AppError) ?? { message: "Unknown error" } as AppError;
    return ResEither.error(appError);
  }
}

/**
 * Step 1: Upload a single file to get the URL
 * Returns ResEither<AppError, FileUploadResponse>
 */
export async function uploadFileToServer(
  file: File
): Promise<ResEither<AppError, FileUploadResponse>> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.client.post(`${API_BASE_URL}/upload`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        accept: "*/*",
      },
    });

    const raw = response.data;
    const parsed = FileUploadResponseSchema.parse(raw);
    return ResEither.data(parsed);
  } catch (error) {
    const appError = (error as AppError) ?? { message: "File upload failed" } as AppError;
    return ResEither.error(appError);
  }
}

/**
 * Step 2: Create patient uploaded reports
 * Accepts array of PatientUploadedReportDTO
 * Returns ResEither<AppError, ReportUploadResponse>
 */
export async function createPatientReports(
  reports: PatientUploadedReportDTO[]
): Promise<ResEither<AppError, ReportUploadResponse>> {
  try {
    const response = await api.client.post(API_BASE_URL, reports, {
      headers: {
        "Content-Type": "application/json",
        accept: "*/*",
      },
    });

    const raw = response.data;
    // In case API returns full object, try parsing. If API returns nothing meaningful,
    // return a success default.
    try {
      const parsed = ReportUploadResponseSchema.parse(raw);
      return ResEither.data(parsed);
    } catch {
      // fallback success shape if API doesn't return standard shape
      return ResEither.data({
        status: "success",
        message: "Reports created successfully",
        totalReports: reports.length,
      } as ReportUploadResponse);
    }
  } catch (error) {
    const appError = (error as AppError) ?? { message: "Create reports failed" } as AppError;
    return ResEither.error(appError);
  }
}

/**
 * Complete upload flow: Upload file + Create report
 * Returns ResEither<AppError, ReportUploadResponse>
 */
export async function uploadReportComplete(
  file: File,
  reportData: {
    appointmentId: string;
    reportType: string;
    dateOfTest: string;
    facilityName: string;
    testSource: string; // "internal" | "external"
    description?: string;
    branchId?: number;
    visitId?: number;
    doctorId?: number;
  }
): Promise<ResEither<AppError, ReportUploadResponse>> {
  try {
    // 1) upload file
    const uploadRes = await uploadFileToServer(file);
    if (!uploadRes.isData()) {
      return ResEither.error(uploadRes.getError());
    }
    const uploadResult = uploadRes.getData();

    // 2) create DTO and call createPatientReports
    const dto: PatientUploadedReportDTO = {
      appointmentId: reportData.appointmentId,
      reportType: reportData.reportType,
      reportUrl: uploadResult.url,
      reportDoneAt: new Date(reportData.dateOfTest).toISOString(),
      // DTO expects string for location
      reportDoneLocation: reportData.testSource,
      reportDoneFacilityName: reportData.facilityName,
      description: reportData.description || "",
    };

    const createRes = await createPatientReports([dto]);
    if (!createRes.isData()) {
      return ResEither.error(createRes.getError());
    }

    return ResEither.data(createRes.getData());
  } catch (error) {
    const appError = (error as AppError) ?? { message: "Upload flow failed" } as AppError;
    return ResEither.error(appError);
  }
}
